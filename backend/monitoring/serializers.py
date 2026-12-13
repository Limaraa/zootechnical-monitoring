
from decimal import Decimal

from rest_framework import serializers
from .models import (
    Animal,
    Feed,
    Feeding,
    MilkRecord,
    Reproduction,
    WeightRecord,
)


class AnimalSerializer(serializers.ModelSerializer):
    class Meta:
        model = Animal
        fields = '__all__'


class FeedSerializer(serializers.ModelSerializer):
    class Meta:
        model = Feed
        fields = '__all__'


class FeedingSerializer(serializers.ModelSerializer):
    quantity = serializers.DecimalField(
        max_digits=10,
        decimal_places=2,
        min_value=Decimal('0.01')
    )

    class Meta:
        model = Feeding
        fields = '__all__'


class MilkRecordSerializer(serializers.ModelSerializer):
    daily_yield = serializers.ReadOnlyField()

    morning_yield = serializers.DecimalField(
        max_digits=10,
        decimal_places=2,
        min_value=Decimal('0')
    )

    evening_yield = serializers.DecimalField(
        max_digits=10,
        decimal_places=2,
        min_value=Decimal('0')
    )

    fat_percentage = serializers.DecimalField(
        max_digits=5,
        decimal_places=2,
        min_value=Decimal('0'),
        max_value=Decimal('100'),
        required=False,
        allow_null=True
    )

    protein_percentage = serializers.DecimalField(
        max_digits=5,
        decimal_places=2,
        min_value=Decimal('0'),
        max_value=Decimal('100'),
        required=False,
        allow_null=True
    )

    class Meta:
        model = MilkRecord
        fields = '__all__'


class ReproductionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Reproduction
        fields = '__all__'


class WeightRecordSerializer(serializers.ModelSerializer):
    weight = serializers.DecimalField(
        max_digits=7,
        decimal_places=2,
        min_value=Decimal('0.01')
    )

    class Meta:
        model = WeightRecord
        fields = '__all__'
