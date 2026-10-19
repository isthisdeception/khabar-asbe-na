from django.db import models


class Article(models.Model):
    title_bn = models.CharField(max_length=255, verbose_name='শিরোনাম (বাংলা)')
    slug = models.SlugField(max_length=260, unique=True, verbose_name='স্লাগ')
    summary_bn = models.TextField(verbose_name='সংক্ষিপ্ত পরিচিতি')
    body_bn = models.TextField(verbose_name='মূল লেখা')
    cover_image = models.CharField(max_length=500, blank=True, verbose_name='কভার ছবির লিংক বা পাথ')
    cover_alt_bn = models.CharField(max_length=255, blank=True, verbose_name='কভার ছবির অল্টার টেক্সট')
    reading_minutes = models.PositiveIntegerField(default=5, verbose_name='পড়ার সময় (মিনিট)')
    is_published = models.BooleanField(default=True, verbose_name='প্রকাশিত')
    published_at = models.DateTimeField(null=True, blank=True, verbose_name='প্রকাশের সময়')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='তৈরির সময়')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='হালনাগাদের সময়')

    class Meta:
        verbose_name = 'ব্লগ নিবন্ধ'
        verbose_name_plural = 'ব্লগ নিবন্ধসমূহ'
        ordering = ['-published_at', '-created_at']
        indexes = [
            models.Index(fields=['slug']),
            models.Index(fields=['is_published', 'published_at']),
        ]

    def __str__(self):
        return self.title_bn
