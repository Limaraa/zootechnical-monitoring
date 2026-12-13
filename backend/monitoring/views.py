from rest_framework import viewsets
from rest_framework.filters import SearchFilter, OrderingFilter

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
)

from .permissions import RoleBasedPermission


class BaseModelViewSet(viewsets.ModelViewSet):
    permission_classes = [RoleBasedPermission]
    filter_backends = [SearchFilter, OrderingFilter]

    def perform_destroy(self, instance):
        from django.db.models import ProtectedError
        from rest_framework.exceptions import ValidationError

        try:
            instance.delete()
        except ProtectedError:
            raise ValidationError({
                'detail': 'Нельзя удалить запись, так как с ней связаны другие данные.'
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
    ordering_fields = ['record_date', 'morning_yield', 'evening_yield']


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
