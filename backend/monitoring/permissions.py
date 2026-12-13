from rest_framework.permissions import BasePermission, SAFE_METHODS


class RoleBasedPermission(BasePermission):
    """
    Права доступа для администратора, зоотехника
    и руководителя фермы.
    """

    def has_permission(self, request, view):
        user = request.user

        if not user or not user.is_authenticated:
            return False

        if user.is_superuser:
            return True

        groups = set(user.groups.values_list('name', flat=True))

        is_admin = 'Administrator' in groups
        is_zootechnician = 'Zootechnician' in groups
        is_manager = 'FarmManager' in groups

        if not (is_admin or is_zootechnician or is_manager):
            return False

        # Все три роли могут просматривать данные.
        if request.method in SAFE_METHODS:
            return True

        # Администратор может изменять все разделы.
        if is_admin:
            return True

        # Зоотехник может изменять рабочие записи,
        # но не справочник кормов.
        if is_zootechnician:
            model = view.queryset.model
            return model.__name__ != 'Feed'

        # Руководитель фермы может только просматривать.
        return False
