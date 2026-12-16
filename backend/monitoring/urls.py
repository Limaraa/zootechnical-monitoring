from django.urls import path
from rest_framework.routers import DefaultRouter

from .views import (
    AnimalViewSet,
    AnimalDetailsView,
    FeedViewSet,
    FeedingViewSet,
    RationViewSet,
    MilkRecordViewSet,
    ReproductionViewSet,
    WeightRecordViewSet,
    UserViewSet,
    CurrentUserView,
    FarmAnalyticsView,
    MilkAnalyticsView,
    MonthlyMilkAnalyticsView,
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
    path(
        'auth/me/',
        CurrentUserView.as_view(),
        name='current-user'
    ),

    path(
        'animals/<int:pk>/details/',
        AnimalDetailsView.as_view(),
        name='animal-details'
    ),

    path(
        'analytics/',
        FarmAnalyticsView.as_view(),
        name='farm-analytics'
    ),

    path(
        'analytics/milk/',
        MilkAnalyticsView.as_view(),
        name='milk-analytics'
    ),

    path(
        'analytics/milk-monthly/',
        MonthlyMilkAnalyticsView.as_view(),
        name='monthly-milk-analytics'
    ),
] + router.urls
