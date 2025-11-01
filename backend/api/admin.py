from django.contrib import admin
from .models import User, Category, Reciter, Album, Track, Playlist, Favorite, ListeningHistory, Download

@admin.register(User)
class UserAdmin(admin.ModelAdmin):
    list_display = ('username', 'email', 'created_at')
    search_fields = ('username', 'email')

@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ('name', 'icon', 'created_at')
    search_fields = ('name',)

@admin.register(Reciter)
class ReciterAdmin(admin.ModelAdmin):
    list_display = ('name', 'name_arabic', 'country', 'created_at')
    search_fields = ('name', 'name_arabic', 'country')
    list_filter = ('country',)

@admin.register(Album)
class AlbumAdmin(admin.ModelAdmin):
    list_display = ('title', 'reciter', 'category', 'release_date', 'created_at')
    search_fields = ('title', 'title_arabic', 'reciter__name')
    list_filter = ('category', 'reciter')

@admin.register(Track)
class TrackAdmin(admin.ModelAdmin):
    list_display = ('title', 'reciter', 'album', 'category', 'duration', 'plays_count', 'created_at')
    search_fields = ('title', 'title_arabic', 'reciter__name')
    list_filter = ('category', 'reciter')
    readonly_fields = ('plays_count',)

@admin.register(Playlist)
class PlaylistAdmin(admin.ModelAdmin):
    list_display = ('name', 'user', 'is_public', 'created_at')
    search_fields = ('name', 'user__username')
    list_filter = ('is_public',)

@admin.register(Favorite)
class FavoriteAdmin(admin.ModelAdmin):
    list_display = ('user', 'track', 'created_at')
    search_fields = ('user__username', 'track__title')

@admin.register(ListeningHistory)
class ListeningHistoryAdmin(admin.ModelAdmin):
    list_display = ('user', 'track', 'played_at', 'duration_listened')
    search_fields = ('user__username', 'track__title')
    list_filter = ('played_at',)

@admin.register(Download)
class DownloadAdmin(admin.ModelAdmin):
    list_display = ('user', 'track', 'downloaded_at')
    search_fields = ('user__username', 'track__title')
