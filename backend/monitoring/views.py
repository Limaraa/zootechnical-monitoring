from django.contrib.auth.models import User
from django.db.models import ProtectedError, Sum, Count
from django.db.models.functions import TruncMonth
from django.shortcuts import get_object_or_404

from rest_framework import viewsets
from rest_framework.filters import SearchFilter, OrderingFilter
from rest_framework.exceptions import ValidationError, PermissionDenied
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from .models import (
    Animal,
    Feed,
    Feeding,
    MilkRecord,
    Reproduction,
    WeightRecord,
    Ration,
)

from .serializers import (
    AnimalSerializer,
    FeedSerializer,
    FeedingSerializer,
    MilkRecordSerializer,
    ReproductionSerializer,
    WeightRecordSerializer,
    RationSerializer,
    UserSerializer,
)

from .permissions import RoleBasedPermission


class IsAdministratorPermission(RoleBasedPermission):
    """Доступ к управлению пользователями только для администратора."""

    def has_permission(self, request, view):
        user = request.user

        if not user or not user.is_authenticated:
            return False

        return (
            user.is_superuser
            or user.groups.filter(name='Administrator').exists()
        )


class BaseModelViewSet(viewsets.ModelViewSet):
    permission_classes = [RoleBasedPermission]
    filter_backends = [SearchFilter, OrderingFilter]

    def perform_destroy(self, instance):
        try:
            instance.delete()
        except ProtectedError:
            raise ValidationError({
                'detail': (
                    'Нельзя удалить запись, '
                    'так как с ней связаны другие данные.'
                )
            })


class AnimalViewSet(BaseModelViewSet):
    queryset = Animal.objects.all()
    serializer_class = AnimalSerializer
    search_fields = ['ear_tag', 'name', 'breed', 'status']
    ordering_fields = ['ear_tag', 'name', 'birth_date']


class FeedViewSet(BaseModelViewSet):
    queryset = Feed.objects.all()
    serializer_class = FeedSerializer
    search_fields = ['name', 'feed_type']
    ordering_fields = ['name', 'feed_type']


class FeedingViewSet(BaseModelViewSet):
    queryset = Feeding.objects.all()
    serializer_class = FeedingSerializer
    search_fields = ['animal__ear_tag', 'feed__name']
    ordering_fields = ['feeding_date', 'quantity']


class RationViewSet(BaseModelViewSet):
    queryset = Ration.objects.prefetch_related('items__feed').all()
    serializer_class = RationSerializer
    search_fields = ['name', 'description', 'items__feed__name']
    ordering_fields = ['name', 'created_at']


class MilkRecordViewSet(BaseModelViewSet):
    queryset = MilkRecord.objects.all()
    serializer_class = MilkRecordSerializer
    search_fields = ['animal__ear_tag']
    ordering_fields = [
        'record_date',
        'morning_yield',
        'evening_yield',
    ]


class MilkAnalyticsView(APIView):
    """Серверная аналитика месячной молочной продуктивности."""

    permission_classes = [RoleBasedPermission]

    def get(self, request):
        queryset = MilkRecord.objects.all()

        animal_id = request.query_params.get('animal')
        year = request.query_params.get('year')

        if animal_id:
            try:
                animal_id = int(animal_id)
                if not Animal.objects.filter(pk=animal_id).exists():
                    raise ValueError
            except (ValueError, TypeError):
                raise ValidationError({
                    'animal': 'Укажите существующий идентификатор животного.'
                })

            queryset = queryset.filter(animal_id=animal_id)

        if year:
            try:
                year = int(year)
                if year < 1900 or year > 2100:
                    raise ValueError
            except (ValueError, TypeError):
                raise ValidationError({
                    'year': 'Укажите корректный год.'
                })

            queryset = queryset.filter(record_date__year=year)

        analytics = (
            queryset
            .annotate(month=TruncMonth('record_date'))
            .values(
                'month',
                'animal_id',
                'animal__name',
                'animal__ear_tag'
            )
            .annotate(
                monthly_yield=Sum('morning_yield') + Sum('evening_yield'),
                records_count=Count('id')
            )
            .order_by('month', 'animal__ear_tag')
        )

        return Response([
            {
                'month': item['month'].strftime('%Y-%m'),
                'animal_id': item['animal_id'],
                'animal_name': item['animal__name'],
                'ear_tag': item['animal__ear_tag'],
                'monthly_yield': item['monthly_yield'],
                'records_count': item['records_count'],
            }
            for item in analytics
        ])


class ReproductionViewSet(BaseModelViewSet):
    queryset = Reproduction.objects.all()
    serializer_class = ReproductionSerializer
    search_fields = ['animal__ear_tag', 'event_type', 'result']
    ordering_fields = ['event_date', 'event_type']


class WeightRecordViewSet(BaseModelViewSet):
    queryset = WeightRecord.objects.all()
    serializer_class = WeightRecordSerializer
    search_fields = ['animal__ear_tag']
    ordering_fields = ['weight_date', 'weight']


class AnimalDetailsView(APIView):
    """Индивидуальная карточка и единая история животного."""

    permission_classes = [RoleBasedPermission]

    def get(self, request, pk):
        animal = get_object_or_404(Animal.objects.all(), pk=pk)

        history = []

        for record in animal.feedings.select_related('feed').all():
            history.append({
                'date': record.feeding_date,
                'event_type': 'feeding',
                'title': 'Кормление',
                'details': f'{record.feed.name} - {record.quantity} кг',
                'data': {
                    'feed': record.feed.name,
                    'quantity': record.quantity,
                },
            })

        for record in animal.milk_records.all():
            history.append({
                'date': record.record_date,
                'event_type': 'milk',
                'title': 'Молочная продуктивность',
                'details': (
                    f'Утро: {record.morning_yield} л; '
                    f'вечер: {record.evening_yield} л; '
                    f'за сутки: {record.daily_yield} л'
                ),
                'data': {
                    'morning_yield': record.morning_yield,
                    'evening_yield': record.evening_yield,
                    'daily_yield': record.daily_yield,
                    'fat_percentage': record.fat_percentage,
                    'protein_percentage': record.protein_percentage,
                },
            })

        for record in animal.reproduction_records.all():
            history.append({
                'date': record.event_date,
                'event_type': 'reproduction',
                'title': record.get_event_type_display(),
                'details': (
                    record.result
                    or 'Дополнительные сведения отсутствуют'
                ),
                'data': {
                    'event_type': record.event_type,
                    'result': record.result,
                },
            })

        for record in animal.weight_records.all():
            history.append({
                'date': record.weight_date,
                'event_type': 'weight',
                'title': 'Взвешивание',
                'details': f'{record.weight} кг',
                'data': {
                    'weight': record.weight,
                },
            })

        history.sort(
            key=lambda item: (item['date'], item['event_type']),
            reverse=True
        )

        return Response({
            'animal': AnimalSerializer(animal).data,
            'history': history,
            'history_count': len(history),
        })


class UserViewSet(viewsets.ModelViewSet):
    """Управление учётными записями пользователей фермы."""

    queryset = User.objects.filter(
        is_superuser=False
    ).prefetch_related('groups')

    serializer_class = UserSerializer
    permission_classes = [IsAdministratorPermission]

    http_method_names = [
        'get',
        'post',
        'patch',
        'delete',
        'head',
        'options',
    ]

    def perform_create(self, serializer):
        serializer.save()

    def perform_update(self, serializer):
        if serializer.instance.pk == self.request.user.pk:
            raise PermissionDenied(
                'Нельзя изменять собственную учётную запись '
                'через управление пользователями.'
            )

        serializer.save()

    def perform_destroy(self, instance):
        if instance.pk == self.request.user.pk:
            raise PermissionDenied(
                'Нельзя заблокировать собственную учётную запись.'
            )

        instance.is_active = False
        instance.save(update_fields=['is_active'])


class CurrentUserView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user

        if user.is_superuser:
            role = 'Administrator'
        else:
            role = user.groups.values_list(
                'name',
                flat=True
            ).first()

        return Response({
            'id': user.id,
            'username': user.username,
            'first_name': user.first_name,
            'last_name': user.last_name,
            'email': user.email,
            'role': role,
            'is_active': user.is_active,
        })


class FarmAnalyticsView(APIView):
    permission_classes = [RoleBasedPermission]

    def get(self, request):
        animals_total = Animal.objects.count()
        animals_active = Animal.objects.filter(
            status='active'
        ).count()

        milk_total = MilkRecord.objects.aggregate(
            total=Sum('morning_yield') + Sum('evening_yield')
        )['total'] or 0

        milk_average = MilkRecord.objects.aggregate(
            average=Sum('morning_yield') + Sum('evening_yield')
        )['average'] or 0

        milk_records_count = MilkRecord.objects.count()

        if milk_records_count:
            milk_average = milk_average / milk_records_count

        return Response({
            'animals_total': animals_total,
            'animals_active': animals_active,
            'milk_total': milk_total,
            'milk_average_per_day': round(milk_average, 2),
            'milk_records_count': milk_records_count,
            'feeds_total': Feed.objects.count(),
            'feedings_total': Feeding.objects.count(),
            'reproduction_events_total': Reproduction.objects.count(),
            'weight_records_total': WeightRecord.objects.count(),
        })


class MonthlyMilkAnalyticsView(APIView):
    permission_classes = [RoleBasedPermission]

    def get(self, request):
        records = (
            MilkRecord.objects
            .annotate(month=TruncMonth('record_date'))
            .values('month')
            .annotate(
                morning_total=Sum('morning_yield'),
                evening_total=Sum('evening_yield'),
                records_count=Count('id'),
            )
            .order_by('month')
        )

        result = []

        for record in records:
            morning = record['morning_total'] or 0
            evening = record['evening_total'] or 0

            result.append({
                'month': record['month'].strftime('%Y-%m'),
                'morning_yield': morning,
                'evening_yield': evening,
                'total_yield': morning + evening,
                'records_count': record['records_count'],
            })

        return Response(result)
