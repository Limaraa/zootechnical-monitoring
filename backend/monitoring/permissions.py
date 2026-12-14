from rest_framework.permissions import BasePermission, SAFE_METHODS

from .models import Feed


class RoleBasedPermission(BasePermission):
    """
    Разграничение доступа к данным фермы по ролям.
    """

    def has_permission(self, request, view):
        user = request.user

        if not user or not user.is_authenticated:
            return False

        # Суперпользователь имеет полный доступ.
        if user.is_superuser:
            return True

        groups = set(
            user.groups.values_list('name', flat=True)
        )

        # Администратор имеет полный доступ.
        if 'Administrator' in groups:
            return True

        # Пользователь должен иметь одну из рабочих ролей.
        if not groups.intersection({
            'Zootechnician',
            'FarmManager',
        }):
            return False

        # Обе роли имеют право чтения.
        if request.method in SAFE_METHODS:
            return True

        # Руководитель фермы не может изменять данные.
        if 'FarmManager' in groups:
            return False

        # Зоотехник не управляет справочником кормов.
        if 'Zootechnician' in groups:
            queryset = getattr(view, 'queryset', None)

            if queryset is None:
                return False

            if queryset.model == Feed:
                return False

            return request.method in {
                'POST',
                'PUT',
                'PATCH',
                'DELETE',
            }

        return False
