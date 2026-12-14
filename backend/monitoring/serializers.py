from decimal import Decimal

from django.db import transaction
from django.contrib.auth.models import User, Group
from django.contrib.auth.password_validation import validate_password

from rest_framework import serializers

from .models import (
    Animal,
    Feed,
    Feeding,
    MilkRecord,
    Reproduction,
    WeightRecord,
    Ration,
    RationItem,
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


class RationItemSerializer(serializers.ModelSerializer):
    feed = serializers.PrimaryKeyRelatedField(
        queryset=Feed.objects.all()
    )

    feed_name = serializers.CharField(
        source='feed.name',
        read_only=True
    )

    quantity = serializers.DecimalField(
        max_digits=10,
        decimal_places=2,
        min_value=Decimal('0.01')
    )

    class Meta:
        model = RationItem
        fields = ['id', 'feed', 'feed_name', 'quantity']
        read_only_fields = ['id', 'feed_name']


class RationSerializer(serializers.ModelSerializer):
    items = RationItemSerializer(many=True)

    class Meta:
        model = Ration
        fields = ['id', 'name', 'description', 'created_at', 'items']
        read_only_fields = ['id', 'created_at']

    def validate_items(self, items):
        if not items:
            raise serializers.ValidationError(
                'Рацион должен содержать хотя бы один корм.'
            )

        feed_ids = [item['feed'].id for item in items]

        if len(feed_ids) != len(set(feed_ids)):
            raise serializers.ValidationError(
                'Один и тот же корм нельзя добавить дважды.'
            )

        return items

    @transaction.atomic
    def create(self, validated_data):
        items_data = validated_data.pop('items')
        ration = Ration.objects.create(**validated_data)

        for item_data in items_data:
            RationItem.objects.create(
                ration=ration,
                **item_data
            )

        return ration

    @transaction.atomic
    def update(self, instance, validated_data):
        items_data = validated_data.pop('items', None)

        for attribute, value in validated_data.items():
            setattr(instance, attribute, value)

        instance.save()

        if items_data is not None:
            instance.items.all().delete()

            for item_data in items_data:
                RationItem.objects.create(
                    ration=instance,
                    **item_data
                )

        return instance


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


class UserSerializer(serializers.ModelSerializer):
    role = serializers.ChoiceField(
        choices=[
            ('Administrator', 'Администратор'),
            ('Zootechnician', 'Зоотехник'),
            ('FarmManager', 'Руководитель фермы'),
        ],
        write_only=True,
        required=False,
    )

    password = serializers.CharField(
        write_only=True,
        required=False,
        allow_blank=False,
        validators=[validate_password],
    )

    class Meta:
        model = User
        fields = [
            'id',
            'username',
            'first_name',
            'last_name',
            'email',
            'password',
            'role',
            'is_active',
        ]
        read_only_fields = ['id']

    def create(self, validated_data):
        role = validated_data.pop('role', None)
        password = validated_data.pop('password', None)

        if not role:
            raise serializers.ValidationError({
                'role': 'Необходимо выбрать роль пользователя.'
            })

        if not password:
            raise serializers.ValidationError({
                'password': 'Необходимо указать пароль.'
            })

        group = Group.objects.get(name=role)

        user = User.objects.create_user(
            password=password,
            **validated_data
        )

        user.groups.set([group])

        return user

    def update(self, instance, validated_data):
        role = validated_data.pop('role', None)
        password = validated_data.pop('password', None)

        for attribute, value in validated_data.items():
            setattr(instance, attribute, value)

        if password:
            instance.set_password(password)

        instance.save()

        if role:
            group = Group.objects.get(name=role)
            instance.groups.set([group])

        return instance

    def to_representation(self, instance):
        data = super().to_representation(instance)

        data['role'] = instance.groups.values_list(
            'name',
            flat=True
        ).first()

        return data
