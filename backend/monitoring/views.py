
from django.contrib.auth.models import User
from django.db.models import ProtectedError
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
    """
    Доступ к управлению пользователями только для администратора.
    """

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
    """
    Индивидуальная карточка животного
    и единая история его зоотехнических показателей.
    """

    permission_classes = [RoleBasedPermission]

    def get(self, request, pk):
        animal = get_object_or_404(
            Animal.objects.all(),
            pk=pk
        )

        history = []

        # История кормлений
        for record in animal.feedings.select_related('feed').all():
            history.append({
                'date': record.feeding_date,
                'event_type': 'feeding',
                'title': 'Кормление',
                'details': (
                    f'{record.feed.name} - {record.quantity} кг'
                ),
                'data': {
                    'feed': record.feed.name,
                    'quantity': record.quantity,
                },
            })

        # История молочной продуктивности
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

        # История воспроизводства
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

        # История взвешиваний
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

        # Сортировка от новых событий к старым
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
    """
    Управление учётными записями пользователей фермы.
    """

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
