from django.urls import path
from rest_framework.routers import DefaultRouter

from .views import (
    AnimalViewSet,
    FeedViewSet,
    FeedingViewSet,
    RationViewSet,
    MilkRecordViewSet,
    ReproductionViewSet,
    WeightRecordViewSet,
    UserViewSet,
    CurrentUserView,
)

router = DefaultRouter()

router.register('animals', AnimalViewSet)
router.register('feeds', FeedViewSet)
router.register('feedings', FeedingViewSet)
router.register('rations', RationViewSet)
router.register('milk-records', MilkRecordViewSet)
router.register('reproduction', ReproductionViewSet)
router.register('weight-records', WeightRecordViewSet)
router.register('users', UserViewSet, basename='user')

urlpatterns = [
    path('auth/me/', CurrentUserView.as_view(), name='current-user'),
] + router.urls