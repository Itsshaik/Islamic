from rest_framework import viewsets, status, filters
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import authenticate
from django.db.models import Q
from .models import User, Category, Reciter, Album, Track, Playlist, Favorite, ListeningHistory, Download
from .serializers import (
    UserSerializer, UserRegistrationSerializer, CategorySerializer,
    ReciterSerializer, AlbumSerializer, TrackSerializer, PlaylistSerializer,
    FavoriteSerializer, ListeningHistorySerializer, DownloadSerializer
)

@api_view(['POST'])
@permission_classes([AllowAny])
def register(request):
    serializer = UserRegistrationSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.save()
        refresh = RefreshToken.for_user(user)
        return Response({
            'user': UserSerializer(user).data,
            'tokens': {
                'refresh': str(refresh),
                'access': str(refresh.access_token),
            }
        }, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['POST'])
@permission_classes([AllowAny])
def login(request):
    username = request.data.get('username')
    password = request.data.get('password')
    
    user = authenticate(username=username, password=password)
    if user:
        refresh = RefreshToken.for_user(user)
        return Response({
            'user': UserSerializer(user).data,
            'tokens': {
                'refresh': str(refresh),
                'access': str(refresh.access_token),
            }
        })
    return Response({'error': 'Invalid credentials'}, status=status.HTTP_401_UNAUTHORIZED)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def current_user(request):
    serializer = UserSerializer(request.user)
    return Response(serializer.data)

class CategoryViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [AllowAny]

class ReciterViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Reciter.objects.all()
    serializer_class = ReciterSerializer
    permission_classes = [AllowAny]
    filter_backends = [filters.SearchFilter]
    search_fields = ['name', 'name_arabic', 'country']
    
    @action(detail=True, methods=['get'])
    def tracks(self, request, pk=None):
        reciter = self.get_object()
        tracks = reciter.tracks.all()
        serializer = TrackSerializer(tracks, many=True, context={'request': request})
        return Response(serializer.data)
    
    @action(detail=True, methods=['get'])
    def albums(self, request, pk=None):
        reciter = self.get_object()
        albums = reciter.albums.all()
        serializer = AlbumSerializer(albums, many=True)
        return Response(serializer.data)

class AlbumViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Album.objects.all()
    serializer_class = AlbumSerializer
    permission_classes = [AllowAny]
    filter_backends = [filters.SearchFilter]
    search_fields = ['title', 'title_arabic', 'reciter__name']
    
    @action(detail=True, methods=['get'])
    def tracks(self, request, pk=None):
        album = self.get_object()
        tracks = album.tracks.all()
        serializer = TrackSerializer(tracks, many=True, context={'request': request})
        return Response(serializer.data)

class TrackViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Track.objects.select_related('reciter', 'album', 'category').all()
    serializer_class = TrackSerializer
    permission_classes = [AllowAny]
    filter_backends = [filters.SearchFilter]
    search_fields = ['title', 'title_arabic', 'reciter__name', 'album__title']
    
    def get_serializer_context(self):
        return {'request': self.request}
    
    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        instance.plays_count += 1
        instance.save()
        
        if request.user.is_authenticated:
            ListeningHistory.objects.create(user=request.user, track=instance)
        
        serializer = self.get_serializer(instance)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def popular(self, request):
        tracks = self.queryset.order_by('-plays_count')[:20]
        serializer = self.get_serializer(tracks, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def recent(self, request):
        tracks = self.queryset.order_by('-created_at')[:20]
        serializer = self.get_serializer(tracks, many=True)
        return Response(serializer.data)

class PlaylistViewSet(viewsets.ModelViewSet):
    serializer_class = PlaylistSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        if self.action in ['list', 'retrieve']:
            return Playlist.objects.filter(Q(user=user) | Q(is_public=True))
        return Playlist.objects.filter(user=user)
    
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
    
    def update(self, request, *args, **kwargs):
        playlist = self.get_object()
        if playlist.user != request.user:
            return Response({'error': 'Permission denied'}, status=status.HTTP_403_FORBIDDEN)
        return super().update(request, *args, **kwargs)
    
    def partial_update(self, request, *args, **kwargs):
        playlist = self.get_object()
        if playlist.user != request.user:
            return Response({'error': 'Permission denied'}, status=status.HTTP_403_FORBIDDEN)
        return super().partial_update(request, *args, **kwargs)
    
    def destroy(self, request, *args, **kwargs):
        playlist = self.get_object()
        if playlist.user != request.user:
            return Response({'error': 'Permission denied'}, status=status.HTTP_403_FORBIDDEN)
        return super().destroy(request, *args, **kwargs)
    
    @action(detail=True, methods=['post'])
    def add_track(self, request, pk=None):
        playlist = self.get_object()
        if playlist.user != request.user:
            return Response({'error': 'Permission denied'}, status=status.HTTP_403_FORBIDDEN)
        
        track_id = request.data.get('track_id')
        try:
            track = Track.objects.get(id=track_id)
            playlist.tracks.add(track)
            return Response({'status': 'track added'})
        except Track.DoesNotExist:
            return Response({'error': 'Track not found'}, status=status.HTTP_404_NOT_FOUND)
    
    @action(detail=True, methods=['post'])
    def remove_track(self, request, pk=None):
        playlist = self.get_object()
        if playlist.user != request.user:
            return Response({'error': 'Permission denied'}, status=status.HTTP_403_FORBIDDEN)
        
        track_id = request.data.get('track_id')
        try:
            track = Track.objects.get(id=track_id)
            playlist.tracks.remove(track)
            return Response({'status': 'track removed'})
        except Track.DoesNotExist:
            return Response({'error': 'Track not found'}, status=status.HTTP_404_NOT_FOUND)

class FavoriteViewSet(viewsets.ModelViewSet):
    serializer_class = FavoriteSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return Favorite.objects.filter(user=self.request.user)
    
    def create(self, request):
        track_id = request.data.get('track_id')
        try:
            track = Track.objects.get(id=track_id)
            favorite, created = Favorite.objects.get_or_create(user=request.user, track=track)
            if created:
                return Response(FavoriteSerializer(favorite).data, status=status.HTTP_201_CREATED)
            return Response({'status': 'already favorited'})
        except Track.DoesNotExist:
            return Response({'error': 'Track not found'}, status=status.HTTP_404_NOT_FOUND)
    
    @action(detail=False, methods=['post'])
    def remove(self, request):
        track_id = request.data.get('track_id')
        try:
            favorite = Favorite.objects.get(user=request.user, track_id=track_id)
            favorite.delete()
            return Response({'status': 'removed from favorites'})
        except Favorite.DoesNotExist:
            return Response({'error': 'Favorite not found'}, status=status.HTTP_404_NOT_FOUND)

class ListeningHistoryViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = ListeningHistorySerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return ListeningHistory.objects.filter(user=self.request.user)

class DownloadViewSet(viewsets.ModelViewSet):
    serializer_class = DownloadSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return Download.objects.filter(user=self.request.user)
    
    def create(self, request):
        track_id = request.data.get('track_id')
        try:
            track = Track.objects.get(id=track_id)
            download, created = Download.objects.get_or_create(user=request.user, track=track)
            if created:
                return Response(DownloadSerializer(download).data, status=status.HTTP_201_CREATED)
            return Response({'status': 'already downloaded'})
        except Track.DoesNotExist:
            return Response({'error': 'Track not found'}, status=status.HTTP_404_NOT_FOUND)
