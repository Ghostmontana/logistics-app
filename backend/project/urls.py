from django.contrib import admin
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from store.views import (
    ProductViewSet, OrderViewSet, SecurityLogViewSet, ChatMessageViewSet,
    register_user, login_user, get_current_user, elevate_to_admin
)

router = DefaultRouter()
router.register(r'products', ProductViewSet)
router.register(r'orders', OrderViewSet)
router.register(r'security-logs', SecurityLogViewSet)
router.register(r'chat', ChatMessageViewSet)

from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/register/', register_user, name='register'),
    path('api/auth/login/', login_user, name='login'),
    path('api/auth/elevate-to-admin/', elevate_to_admin, name='elevate_admin'),
    path('api/auth/me/', get_current_user, name='me'),
    path('api/', include(router.urls)),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)