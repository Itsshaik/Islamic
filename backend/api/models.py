from django.db import models
from django.contrib.auth.models import AbstractUser

class User(AbstractUser):
    profile_image = models.ImageField(upload_to='profiles/', null=True, blank=True)
    bio = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return self.username

class Category(models.Model):
    name = models.CharField(max_length=100)
    description = models.TextField(blank=True)
    icon = models.CharField(max_length=50, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        verbose_name_plural = 'Categories'
        ordering = ['name']
    
    def __str__(self):
        return self.name

class Reciter(models.Model):
    name = models.CharField(max_length=200)
    name_arabic = models.CharField(max_length=200, blank=True)
    bio = models.TextField(blank=True)
    image = models.ImageField(upload_to='reciters/', null=True, blank=True)
    country = models.CharField(max_length=100, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['name']
    
    def __str__(self):
        return self.name

class Album(models.Model):
    title = models.CharField(max_length=200)
    title_arabic = models.CharField(max_length=200, blank=True)
    description = models.TextField(blank=True)
    cover_image = models.ImageField(upload_to='albums/', null=True, blank=True)
    reciter = models.ForeignKey(Reciter, on_delete=models.CASCADE, related_name='albums')
    category = models.ForeignKey(Category, on_delete=models.SET_NULL, null=True, related_name='albums')
    release_date = models.DateField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.title} - {self.reciter.name}"

class Track(models.Model):
    title = models.CharField(max_length=200)
    title_arabic = models.CharField(max_length=200, blank=True)
    reciter = models.ForeignKey(Reciter, on_delete=models.CASCADE, related_name='tracks')
    album = models.ForeignKey(Album, on_delete=models.CASCADE, null=True, blank=True, related_name='tracks')
    category = models.ForeignKey(Category, on_delete=models.SET_NULL, null=True, related_name='tracks')
    audio_file = models.FileField(upload_to='audio/')
    duration = models.IntegerField(help_text='Duration in seconds')
    track_number = models.IntegerField(null=True, blank=True)
    plays_count = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['track_number', 'title']
    
    def __str__(self):
        return f"{self.title} - {self.reciter.name}"

class Playlist(models.Model):
    name = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='playlists')
    tracks = models.ManyToManyField(Track, related_name='playlists', blank=True)
    is_public = models.BooleanField(default=True)
    cover_image = models.ImageField(upload_to='playlists/', null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.name} - {self.user.username}"

class Favorite(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='favorites')
    track = models.ForeignKey(Track, on_delete=models.CASCADE, related_name='favorited_by')
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        unique_together = ('user', 'track')
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.user.username} - {self.track.title}"

class ListeningHistory(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='listening_history')
    track = models.ForeignKey(Track, on_delete=models.CASCADE, related_name='history')
    played_at = models.DateTimeField(auto_now_add=True)
    duration_listened = models.IntegerField(default=0, help_text='Duration listened in seconds')
    
    class Meta:
        verbose_name_plural = 'Listening Histories'
        ordering = ['-played_at']
    
    def __str__(self):
        return f"{self.user.username} - {self.track.title} at {self.played_at}"

class Download(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='downloads')
    track = models.ForeignKey(Track, on_delete=models.CASCADE, related_name='downloads')
    downloaded_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        unique_together = ('user', 'track')
        ordering = ['-downloaded_at']
    
    def __str__(self):
        return f"{self.user.username} - {self.track.title}"
