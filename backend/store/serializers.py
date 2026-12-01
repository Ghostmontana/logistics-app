from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Product, Order, SecurityLog, UserProfile, ChatMessage


class ProductSerializer(serializers.ModelSerializer):
    class Meta:
        model = Product
        fields = ['id', 'name', 'description', 'price', 'quantity', 'image', 'created_at']


class OrderSerializer(serializers.ModelSerializer):
    product_name = serializers.ReadOnlyField(source='product.name')

    class Meta:
        model = Order
        fields = ['id', 'user', 'product', 'product_name', 'quantity', 'total_price', 'status', 'created_at', 'paid_at']


class SecurityLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = SecurityLog
        fields = ['id', 'user', 'event_type', 'description', 'ip_address', 'created_at']


class UserProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserProfile
        fields = ['role', 'phone']


class UserSerializer(serializers.ModelSerializer):
    role = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'role', 'is_staff', 'is_superuser']

    def get_role(self, obj):
        if hasattr(obj, 'profile'):
            return obj.profile.role
        if obj.is_superuser or obj.is_staff:
            return 'admin'
        return 'customer'


class RegisterSerializer(serializers.Serializer):
    username = serializers.CharField(max_length=150)
    email = serializers.EmailField(required=False, allow_blank=True)
    password = serializers.CharField(write_only=True, min_length=4)
    role = serializers.ChoiceField(choices=['customer', 'sales', 'admin'], default='customer')
    security_key = serializers.CharField(required=False, allow_blank=True)

    def validate(self, attrs):
        role = attrs.get('role')
        key = attrs.get('security_key', '')
        if role == 'admin' and key != 'ADMIN2026':
            raise serializers.ValidationError({"security_key": "Invalid Admin secret credentials key (use ADMIN2026)."})
        if role == 'sales' and key != 'SALES2026':
            raise serializers.ValidationError({"security_key": "Invalid Sales Person secret key (use SALES2026)."})
        return attrs


class ChatMessageSerializer(serializers.ModelSerializer):
    product_name = serializers.ReadOnlyField(source='product.name')

    class Meta:
        model = ChatMessage
        fields = [
            'id', 'sender', 'sender_name', 'sender_role', 'receiver',
            'message', 'topic', 'product', 'product_name', 'order',
            'offer_price', 'offer_status', 'created_at'
        ]