from rest_framework import serializers
from .models import User, Category, Reciter, Album, Track, Playlist, Favorite, ListeningHistory, Download

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('id', 'username', 'email', 'profile_image', 'bio', 'created_at')
        read_only_fields = ('id', 'created_at')

class UserRegistrationSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)
    password2 = serializers.CharField(write_only=True, min_length=6)
    
    class Meta:
        model = User
        fields = ('username', 'email', 'password', 'password2')
    
    def validate(self, data):
        if data['password'] != data['password2']:
            raise serializers.ValidationError("Passwords do not match")
        return data
    
    def create(self, validated_data):
        validated_data.pop('password2')
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data['email'],
            password=validated_data['password']
        )
        return user

class CategorySerializer(serializers.ModelSerializer):
    tracks_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Category
        fields = ('id', 'name', 'description', 'icon', 'tracks_count', 'created_at')
    
    def get_tracks_count(self, obj):
        return obj.tracks.count()

class ReciterSerializer(serializers.ModelSerializer):
    tracks_count = serializers.SerializerMethodField()
    albums_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Reciter
        fields = ('id', 'name', 'name_arabic', 'bio', 'image', 'country', 'tracks_count', 'albums_count', 'created_at')
    
    def get_tracks_count(self, obj):
        return obj.tracks.count()
    
    def get_albums_count(self, obj):
        return obj.albums.count()

class AlbumSerializer(serializers.ModelSerializer):
    reciter = ReciterSerializer(read_only=True)
    reciter_id = serializers.PrimaryKeyRelatedField(
        queryset=Reciter.objects.all(), source='reciter', write_only=True
    )
    category = CategorySerializer(read_only=True)
    tracks_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Album
        fields = ('id', 'title', 'title_arabic', 'description', 'cover_image', 
                  'reciter', 'reciter_id', 'category', 'release_date', 
                  'tracks_count', 'created_at')
    
    def get_tracks_count(self, obj):
        return obj.tracks.count()

class TrackSerializer(serializers.ModelSerializer):
    reciter = ReciterSerializer(read_only=True)
    album = AlbumSerializer(read_only=True)
    category = CategorySerializer(read_only=True)
    is_favorited = serializers.SerializerMethodField()
    is_downloaded = serializers.SerializerMethodField()
    
    class Meta:
        model = Track
        fields = ('id', 'title', 'title_arabic', 'reciter', 'album', 'category',
                  'audio_file', 'duration', 'track_number', 'plays_count', 
                  'is_favorited', 'is_downloaded', 'created_at')
    
    def get_is_favorited(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return Favorite.objects.filter(user=request.user, track=obj).exists()
        return False
    
    def get_is_downloaded(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return Download.objects.filter(user=request.user, track=obj).exists()
        return False

class PlaylistSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    tracks = TrackSerializer(many=True, read_only=True)
    tracks_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Playlist
        fields = ('id', 'name', 'description', 'user', 'tracks', 'tracks_count',
                  'is_public', 'cover_image', 'created_at', 'updated_at')
        read_only_fields = ('created_at', 'updated_at')
    
    def get_tracks_count(self, obj):
        return obj.tracks.count()

class FavoriteSerializer(serializers.ModelSerializer):
    track = TrackSerializer(read_only=True)
    
    class Meta:
        model = Favorite
        fields = ('id', 'track', 'created_at')
        read_only_fields = ('created_at',)

class ListeningHistorySerializer(serializers.ModelSerializer):
    track = TrackSerializer(read_only=True)
    
    class Meta:
        model = ListeningHistory
        fields = ('id', 'track', 'played_at', 'duration_listened')

class DownloadSerializer(serializers.ModelSerializer):
    track = TrackSerializer(read_only=True)
    
    class Meta:
        model = Download
        fields = ('id', 'track', 'downloaded_at')
