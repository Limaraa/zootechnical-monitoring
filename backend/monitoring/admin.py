
from django.contrib import admin
from .models import (
    Animal,
    Feed,
    Feeding,
    MilkRecord,
    Reproduction,
    WeightRecord,
)


admin.site.register(Animal)
admin.site.register(Feed)
admin.site.register(Feeding)
admin.site.register(MilkRecord)
admin.site.register(Reproduction)
admin.site.register(WeightRecord)
