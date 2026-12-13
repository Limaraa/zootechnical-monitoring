from django.db import models
from django.db.models import Q


class Animal(models.Model):
    ear_tag = models.CharField(max_length=50, unique=True)
    name = models.CharField(max_length=100, blank=True)
    breed = models.CharField(max_length=100)
    birth_date = models.DateField()
    sex = models.CharField(max_length=20)
    status = models.CharField(max_length=30)

    def __str__(self):
        return self.ear_tag


class Feed(models.Model):
    name = models.CharField(max_length=100)
    feed_type = models.CharField(max_length=100)

    def __str__(self):
        return self.name


class Ration(models.Model):
    name = models.CharField(max_length=150, unique=True)
    description = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name


class RationItem(models.Model):
    ration = models.ForeignKey(
        Ration,
        on_delete=models.CASCADE,
        related_name='items'
    )
    feed = models.ForeignKey(
        Feed,
        on_delete=models.PROTECT,
        related_name='ration_items'
    )
    quantity = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=['ration', 'feed'],
                name='unique_feed_in_ration'
            ),
            models.CheckConstraint(
                condition=Q(quantity__gt=0),
                name='ration_item_quantity_positive'
            )
        ]

    def __str__(self):
        return f'{self.ration} — {self.feed}'


class Feeding(models.Model):
    animal = models.ForeignKey(
        Animal,
        on_delete=models.PROTECT,
        related_name='feedings'
    )
    feed = models.ForeignKey(
        Feed,
        on_delete=models.PROTECT,
        related_name='feedings'
    )
    quantity = models.DecimalField(max_digits=10, decimal_places=2)
    feeding_date = models.DateField()

    class Meta:
        constraints = [
            models.CheckConstraint(
                condition=Q(quantity__gt=0),
                name='feeding_quantity_positive'
            )
        ]

    def __str__(self):
        return f'{self.animal} — {self.feed}'


class MilkRecord(models.Model):
    animal = models.ForeignKey(
        Animal,
        on_delete=models.PROTECT,
        related_name='milk_records'
    )
    record_date = models.DateField()
    morning_yield = models.DecimalField(max_digits=10, decimal_places=2)
    evening_yield = models.DecimalField(max_digits=10, decimal_places=2)
    fat_percentage = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        null=True,
        blank=True
    )
    protein_percentage = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        null=True,
        blank=True
    )

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=['animal', 'record_date'],
                name='unique_animal_milk_record_date'
            ),
            models.CheckConstraint(
                condition=Q(morning_yield__gte=0),
                name='milk_morning_nonnegative'
            ),
            models.CheckConstraint(
                condition=Q(evening_yield__gte=0),
                name='milk_evening_nonnegative'
            ),
            models.CheckConstraint(
                condition=Q(fat_percentage__isnull=True) |
                (Q(fat_percentage__gte=0) & Q(fat_percentage__lte=100)),
                name='milk_fat_percentage_valid'
            ),
            models.CheckConstraint(
                condition=Q(protein_percentage__isnull=True) |
                (Q(protein_percentage__gte=0) & Q(protein_percentage__lte=100)),
                name='milk_protein_percentage_valid'
            ),
        ]

    @property
    def daily_yield(self):
        return self.morning_yield + self.evening_yield

    def __str__(self):
        return f'{self.animal} — {self.record_date}'


class Reproduction(models.Model):
    EVENT_TYPES = [
        ('insemination', 'Осеменение'),
        ('calving', 'Отёл'),
    ]

    animal = models.ForeignKey(
        Animal,
        on_delete=models.PROTECT,
        related_name='reproduction_records'
    )
    event_type = models.CharField(max_length=20, choices=EVENT_TYPES)
    event_date = models.DateField()
    result = models.CharField(max_length=255, blank=True)

    def __str__(self):
        return f'{self.animal} — {self.get_event_type_display()}'


class WeightRecord(models.Model):
    animal = models.ForeignKey(
        Animal,
        on_delete=models.PROTECT,
        related_name='weight_records'
    )
    weight_date = models.DateField()
    weight = models.DecimalField(max_digits=7, decimal_places=2)

    class Meta:
        constraints = [
            models.CheckConstraint(
                condition=Q(weight__gt=0),
                name='weight_positive'
            )
        ]

    def __str__(self):
        return f'{self.animal} — {self.weight_date}'
