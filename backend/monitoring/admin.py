from django.contrib import admin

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


class RationItemInline(admin.TabularInline):
    model = RationItem
    extra = 1


@admin.register(Ration)
class RationAdmin(admin.ModelAdmin):
    list_display = ('name', 'created_at')
    search_fields = ('name', 'description')
    inlines = [RationItemInline]


admin.site.register(Animal)
admin.site.register(Feed)
admin.site.register(Feeding)
admin.site.register(MilkRecord)
admin.site.register(Reproduction)
admin.site.register(WeightRecord)
