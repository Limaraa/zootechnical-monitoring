from django.core.management.base import BaseCommand
from django.contrib.auth.models import Group, Permission
from django.contrib.contenttypes.models import ContentType

from monitoring.models import (
    Animal,
    Feed,
    Feeding,
    MilkRecord,
    Reproduction,
    WeightRecord,
)


class Command(BaseCommand):
    help = 'Создание групп и настройка прав пользователей'

    def handle(self, *args, **options):
        models = [
            Animal,
            Feed,
            Feeding,
            MilkRecord,
            Reproduction,
            WeightRecord,
        ]

        administrator, _ = Group.objects.get_or_create(
            name='Administrator'
        )
        zootechnician, _ = Group.objects.get_or_create(
            name='Zootechnician'
        )
        manager, _ = Group.objects.get_or_create(
            name='FarmManager'
        )

        # Администратор: все права на все доменные модели.
        admin_permissions = []
        for model in models:
            content_type = ContentType.objects.get_for_model(model)
            admin_permissions.extend(
                Permission.objects.filter(content_type=content_type)
            )
        administrator.permissions.set(admin_permissions)

        # Зоотехник: просмотр всех данных и изменение рабочих записей.
        zootechnician_permissions = []
        for model in models:
            content_type = ContentType.objects.get_for_model(model)

            if model == Feed:
                codenames = ['view_feed']
            else:
                codenames = [
                    'view_' + model._meta.model_name,
                    'add_' + model._meta.model_name,
                    'change_' + model._meta.model_name,
                    'delete_' + model._meta.model_name,
                ]

            zootechnician_permissions.extend(
                Permission.objects.filter(
                    content_type=content_type,
                    codename__in=codenames,
                )
            )
        zootechnician.permissions.set(zootechnician_permissions)

        # Руководитель фермы: только просмотр.
        manager_permissions = []
        for model in models:
            content_type = ContentType.objects.get_for_model(model)
            manager_permissions.extend(
                Permission.objects.filter(
                    content_type=content_type,
                    codename='view_' + model._meta.model_name,
                )
            )
        manager.permissions.set(manager_permissions)

        self.stdout.write(
            self.style.SUCCESS(
                'Группы Administrator, Zootechnician и FarmManager созданы. '
                'Права доступа назначены.'
            )
        )
