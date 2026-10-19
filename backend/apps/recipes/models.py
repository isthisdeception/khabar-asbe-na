from django.db import models
from apps.catalog.models import Food


class Recipe(models.Model):
    food = models.ForeignKey(
        Food,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='recipes',
        verbose_name='সংশ্লিষ্ট খাবার (ঐচ্ছিক)'
    )
    title_bn = models.CharField(max_length=200, verbose_name='রেসিপির নাম (বাংলা)')
    slug = models.SlugField(max_length=220, unique=True, verbose_name='স্লাগ')
    summary_bn = models.TextField(verbose_name='সংক্ষিপ্ত পরিচিতি')
    ingredients = models.JSONField(default=list, verbose_name='উপাদানসমূহ (তালিকা)')
    steps = models.JSONField(default=list, verbose_name='রান্নার ধারাবাহিক ধাপ (তালিকা)')
    prep_minutes = models.PositiveIntegerField(default=15, verbose_name='প্রস্তুতির সময় (মিনিট)')
    cook_minutes = models.PositiveIntegerField(default=30, verbose_name='রান্নার সময় (মিনিট)')
    servings = models.PositiveIntegerField(default=4, verbose_name='পরিবেশন সংখ্যা (জন)')
    difficulty_bn = models.CharField(max_length=50, default='সহজ', verbose_name='কঠিনতার মাত্রা')
    tags = models.JSONField(default=list, blank=True, verbose_name='ট্যাগসমূহ')
    image_url = models.CharField(max_length=500, blank=True, verbose_name='ছবির লিংক বা পাথ')
    image_alt_bn = models.CharField(max_length=255, blank=True, verbose_name='ছবির অল্টার টেক্সট')
    is_published = models.BooleanField(default=True, verbose_name='প্রকাশিত')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='তৈরির সময়')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='হালনাগাদের সময়')

    class Meta:
        verbose_name = 'রেসিপি'
        verbose_name_plural = 'রেসিপিসমূহ'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['slug']),
            models.Index(fields=['is_published', 'created_at']),
        ]

    def __str__(self):
        return self.title_bn
