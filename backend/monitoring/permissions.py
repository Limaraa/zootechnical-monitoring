from rest_framework.permissions import BasePermission, SAFE_METHODS

from .models import Feed


class RoleBasedPermission(BasePermission):
    """
    Разграничение доступа по ролям пользователей.
    """

    def has_permission(self, request, view):
        user = request.user

        if not user or not user.is_authenticated:
            return False

        if user.is_superuser:
            return True

        groups = set(user.groups.values_list('name', flat=True))

        if 'Administrator' in groups:
            return True

        if not groups.intersection({
            'Zootechnician',
            'FarmManager',
        }):
            return False

        if request.method in SAFE_METHODS:
            return True

        if 'FarmManager' in groups:
            return False

        if 'Zootechnician' in groups:
            model = view.queryset.model

            if model == Feed:
                return False

            action_permissions = {
                'POST': 'add',
                'PUT': 'change',
                'PATCH': 'change',
                'DELETE': 'delete',
            }

            action = action_permissions.get(request.method)

            if not action:
                return False

            permission = (
                f'{model._meta.app_label}.'
                f'{action}_{model._meta.model_name}'
            )

            return user.has_perm(permission)

        return False
