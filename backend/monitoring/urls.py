from rest_framework.routers import DefaultRouter

from .views import (
    AnimalViewSet,
    FeedViewSet,
    FeedingViewSet,
    RationViewSet,
    MilkRecordViewSet,
    ReproductionViewSet,
    WeightRecordViewSet,
)

router = DefaultRouter()

router.register('animals', AnimalViewSet)
router.register('feeds', FeedViewSet)
router.register('feedings', FeedingViewSet)
router.register('rations', RationViewSet)
router.register('milk-records', MilkRecordViewSet)
router.register('reproduction', ReproductionViewSet)
router.register('weight-records', WeightRecordViewSet)

urlpatterns = router.urls
