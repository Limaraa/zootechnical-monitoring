from datetime import date, timedelta
from decimal import Decimal

from django.core.management.base import BaseCommand
from django.db import transaction

from monitoring.models import (
    Animal,
    Feed,
    Ration,
    RationItem,
    Feeding,
    MilkRecord,
    Reproduction,
    WeightRecord,
)


class Command(BaseCommand):
    help = 'Заполнение базы демонстрационными данными'

    @transaction.atomic
    def handle(self, *args, **options):
        today = date.today()

        created_counts = {
            'animals': 0,
            'feeds': 0,
            'rations': 0,
            'ration_items': 0,
            'feedings': 0,
            'milk_records': 0,
            'reproduction': 0,
            'weight_records': 0,
        }

        # 1. Животные
        animals_data = [
            {
                'ear_tag': 'DEMO-1001',
                'name': 'Звёздочка',
                'breed': 'Голштинская',
                'birth_date': date(2023, 3, 15),
                'sex': 'female',
                'status': 'active',
            },
            {
                'ear_tag': 'DEMO-1002',
                'name': 'Милка',
                'breed': 'Голштинская',
                'birth_date': date(2024, 5, 20),
                'sex': 'female',
                'status': 'active',
            },
            {
                'ear_tag': 'DEMO-1003',
                'name': 'Ромашка',
                'breed': 'Айрширская',
                'birth_date': date(2023, 8, 10),
                'sex': 'female',
                'status': 'active',
            },
            {
                'ear_tag': 'DEMO-1004',
                'name': 'Ласточка',
                'breed': 'Ярославская',
                'birth_date': date(2025, 2, 12),
                'sex': 'female',
                'status': 'active',
            },
            {
                'ear_tag': 'DEMO-1005',
                'name': 'Белоснежка',
                'breed': 'Голштинская',
                'birth_date': date(2025, 6, 5),
                'sex': 'female',
                'status': 'active',
            },
        ]

        animals = {}

        for data in animals_data:
            animal, created = Animal.objects.get_or_create(
                ear_tag=data['ear_tag'],
                defaults=data,
            )
            animals[data['ear_tag']] = animal

            if created:
                created_counts['animals'] += 1

        # 2. Корма
        feeds_data = [
            ('Сено', 'Грубый корм'),
            ('Силос', 'Сочный корм'),
            ('Сенаж', 'Сочный корм'),
            ('Комбикорм', 'Концентрированный корм'),
            ('Жмых подсолнечный', 'Концентрированный корм'),
            ('Минеральная добавка', 'Минеральный корм'),
        ]

        feeds = {}

        for name, feed_type in feeds_data:
            feed, created = Feed.objects.get_or_create(
                name=name,
                defaults={'feed_type': feed_type},
            )
            feeds[name] = feed

            if created:
                created_counts['feeds'] += 1

        # 3. Рационы
        rations_data = {
            'Рацион дойных коров': {
                'description': 'Рацион для лактирующих коров.',
                'items': {
                    'Сено': Decimal('5.00'),
                    'Силос': Decimal('20.00'),
                    'Комбикорм': Decimal('6.00'),
                    'Жмых подсолнечный': Decimal('1.50'),
                    'Минеральная добавка': Decimal('0.15'),
                },
            },
            'Рацион молодняка': {
                'description': 'Рацион для молодняка крупного рогатого скота.',
                'items': {
                    'Сено': Decimal('3.00'),
                    'Сенаж': Decimal('8.00'),
                    'Комбикорм': Decimal('2.00'),
                },
            },
            'Рацион сухостойных коров': {
                'description': 'Рацион для коров в сухостойный период.',
                'items': {
                    'Сено': Decimal('7.00'),
                    'Сенаж': Decimal('10.00'),
                    'Силос': Decimal('8.00'),
                    'Минеральная добавка': Decimal('0.10'),
                },
            },
        }

        for ration_name, ration_data in rations_data.items():
            ration, created = Ration.objects.get_or_create(
                name=ration_name,
                defaults={
                    'description': ration_data['description'],
                },
            )

            if created:
                created_counts['rations'] += 1

            for feed_name, quantity in ration_data['items'].items():
                _, item_created = RationItem.objects.get_or_create(
                    ration=ration,
                    feed=feeds[feed_name],
                    defaults={'quantity': quantity},
                )

                if item_created:
                    created_counts['ration_items'] += 1

        # 4. Кормления за последние 7 дней
        feeding_plan = [
            ('DEMO-1001', 'Сено', Decimal('5.00')),
            ('DEMO-1001', 'Силос', Decimal('20.00')),
            ('DEMO-1002', 'Сено', Decimal('3.00')),
            ('DEMO-1002', 'Комбикорм', Decimal('2.00')),
            ('DEMO-1003', 'Сено', Decimal('5.00')),
            ('DEMO-1003', 'Силос', Decimal('18.00')),
            ('DEMO-1004', 'Сено', Decimal('3.00')),
            ('DEMO-1005', 'Сенаж', Decimal('8.00')),
        ]

        for day_offset in range(7):
            feeding_date = today - timedelta(days=day_offset)

            for ear_tag, feed_name, quantity in feeding_plan:
                _, created = Feeding.objects.get_or_create(
                    animal=animals[ear_tag],
                    feed=feeds[feed_name],
                    feeding_date=feeding_date,
                    defaults={'quantity': quantity},
                )

                if created:
                    created_counts['feedings'] += 1

        # 5. Молочная продуктивность
        milk_animals = [
            ('DEMO-1001', Decimal('15.00'), Decimal('17.00')),
            ('DEMO-1002', Decimal('11.00'), Decimal('13.00')),
            ('DEMO-1003', Decimal('14.00'), Decimal('16.00')),
        ]

        for day_offset in range(7):
            record_date = today - timedelta(days=day_offset)

            for ear_tag, morning, evening in milk_animals:
                _, created = MilkRecord.objects.get_or_create(
                    animal=animals[ear_tag],
                    record_date=record_date,
                    defaults={
                        'morning_yield': morning,
                        'evening_yield': evening,
                        'fat_percentage': Decimal('3.80'),
                        'protein_percentage': Decimal('3.20'),
                    },
                )

                if created:
                    created_counts['milk_records'] += 1

        # 6. Воспроизводство
        reproduction_data = [
            (
                'DEMO-1001',
                'calving',
                today - timedelta(days=180),
                'Отёл прошёл успешно.',
            ),
            (
                'DEMO-1001',
                'insemination',
                today - timedelta(days=60),
                'Осеменение проведено.',
            ),
            (
                'DEMO-1002',
                'insemination',
                today - timedelta(days=30),
                'Первое осеменение.',
            ),
            (
                'DEMO-1003',
                'calving',
                today - timedelta(days=120),
                'Отёл прошёл успешно.',
            ),
        ]

        for ear_tag, event_type, event_date, result in reproduction_data:
            _, created = Reproduction.objects.get_or_create(
                animal=animals[ear_tag],
                event_type=event_type,
                event_date=event_date,
                defaults={'result': result},
            )

            if created:
                created_counts['reproduction'] += 1

        # 7. Взвешивания
        weight_data = [
            ('DEMO-1001', Decimal('560.00')),
            ('DEMO-1002', Decimal('420.00')),
            ('DEMO-1003', Decimal('530.00')),
            ('DEMO-1004', Decimal('280.00')),
            ('DEMO-1005', Decimal('220.00')),
        ]

        for day_offset in (90, 60, 30, 0):
            weight_date = today - timedelta(days=day_offset)

            for ear_tag, base_weight in weight_data:
                weight = base_weight - Decimal(
                    str(day_offset / 30 * 2)
                )

                _, created = WeightRecord.objects.get_or_create(
                    animal=animals[ear_tag],
                    weight_date=weight_date,
                    defaults={'weight': weight},
                )

                if created:
                    created_counts['weight_records'] += 1

        # 8. Итог
        self.stdout.write('')
        self.stdout.write(
            self.style.SUCCESS(
                'Демонстрационные данные обработаны!'
            )
        )

        for name, count in created_counts.items():
            self.stdout.write(f'{name}: создано {count}')

        self.stdout.write(
            self.style.SUCCESS(
                'Повторный запуск не создаёт дубликаты '
                'демонстрационных записей.'
            )
        )
