from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView
from .views import (
    register, login, current_user,
    CategoryViewSet, ReciterViewSet, AlbumViewSet,
    TrackViewSet, PlaylistViewSet, FavoriteViewSet,
    ListeningHistoryViewSet, DownloadViewSet
)

router = DefaultRouter()
router.register(r'categories', CategoryViewSet)
router.register(r'reciters', ReciterViewSet)
router.register(r'albums', AlbumViewSet)
router.register(r'tracks', TrackViewSet)
router.register(r'playlists', PlaylistViewSet, basename='playlist')
router.register(r'favorites', FavoriteViewSet, basename='favorite')
router.register(r'history', ListeningHistoryViewSet, basename='history')
router.register(r'downloads', DownloadViewSet, basename='download')

urlpatterns = [
    path('auth/register/', register, name='register'),
    path('auth/login/', login, name='login'),
    path('auth/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('auth/me/', current_user, name='current_user'),
    path('', include(router.urls)),
]
