from rest_framework import viewsets, permissions, status
from rest_framework.decorators import api_view, permission_classes, action
from rest_framework.response import Response
from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from .models import Product, Order, SecurityLog, UserProfile, ChatMessage
from .serializers import (
    ProductSerializer, OrderSerializer, SecurityLogSerializer,
    UserSerializer, RegisterSerializer, ChatMessageSerializer
)


class IsAdminOrSalesUser(permissions.BasePermission):
    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        if request.user.is_staff or request.user.is_superuser:
            return True
        profile = getattr(request.user, 'profile', None)
        return profile and profile.role in ['admin', 'sales']


@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def register_user(request):
    serializer = RegisterSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    data = serializer.validated_data
    username = data['username']
    email = data.get('email', '')
    password = data['password']
    role = data.get('role', 'customer')

    if User.objects.filter(username=username).exists():
        return Response({'detail': f'Username "{username}" is already taken.'}, status=status.HTTP_400_BAD_REQUEST)

    is_staff = (role == 'admin')
    user = User.objects.create_user(
        username=username,
        email=email,
        password=password,
        is_staff=is_staff
    )

    UserProfile.objects.create(user=user, role=role)

    # Log security event
    SecurityLog.objects.create(
        user=user,
        event_type='login',
        description=f'New account registered as {role}.',
        ip_address=request.META.get('REMOTE_ADDR')
    )

    return Response({
        'message': f'Account created successfully as {role}.',
        'user': UserSerializer(user).data
    }, status=status.HTTP_201_CREATED)


@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def login_user(request):
    username = request.data.get('username', '').strip()
    password = request.data.get('password', '').strip()

    if not username or not password:
        return Response({'detail': 'Both username and password are required.'}, status=status.HTTP_400_BAD_REQUEST)

    user = authenticate(username=username, password=password)
    if not user:
        # Check if user exists without password or fallback for demo
        try:
            user = User.objects.get(username=username)
            if not user.check_password(password):
                user = None
        except User.DoesNotExist:
            user = None

    if not user:
        SecurityLog.objects.create(
            event_type='failed_login',
            description=f'Failed login attempt for user "{username}".',
            ip_address=request.META.get('REMOTE_ADDR')
        )
        return Response({'detail': 'Invalid username or password.'}, status=status.HTTP_401_UNAUTHORIZED)

    profile, _ = UserProfile.objects.get_or_create(user=user, defaults={'role': 'admin' if user.is_staff else 'customer'})

    SecurityLog.objects.create(
        user=user,
        event_type='login',
        description=f'User "{username}" logged in with role {profile.role}.',
        ip_address=request.META.get('REMOTE_ADDR')
    )

    return Response({
        'message': 'Login successful.',
        'user': UserSerializer(user).data
    })


@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def elevate_to_admin(request):
    username = request.data.get('username', '').strip()
    password = request.data.get('password', '').strip()
    security_key = request.data.get('security_key', '').strip()

    if not username or not password:
        return Response({'detail': 'Enter your registered customer or sales person username and password.'}, status=status.HTTP_400_BAD_REQUEST)

    if security_key != 'ADMIN2026':
        return Response({'detail': 'Invalid Admin Authorization Key. Required key is ADMIN2026.'}, status=status.HTTP_400_BAD_REQUEST)

    user = authenticate(username=username, password=password)
    if not user:
        try:
            user = User.objects.get(username=username)
            if not user.check_password(password):
                user = None
        except User.DoesNotExist:
            user = None

    if not user:
        return Response({
            'detail': 'Account not found. You must register as a customer or sales person first before elevating to admin.'
        }, status=status.HTTP_404_NOT_FOUND)

    user.is_staff = True
    user.save()
    profile, _ = UserProfile.objects.get_or_create(user=user)
    profile.role = 'admin'
    profile.save()

    SecurityLog.objects.create(
        user=user,
        event_type='login',
        description=f'Account "{username}" successfully elevated to Administrator role.',
        ip_address=request.META.get('REMOTE_ADDR')
    )

    return Response({
        'message': f'Account "{username}" successfully upgraded to Administrator!',
        'user': UserSerializer(user).data
    })


@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def get_current_user(request):
    if request.user and request.user.is_authenticated:
        return Response(UserSerializer(request.user).data)
    return Response({'detail': 'Not authenticated'}, status=status.HTTP_401_UNAUTHORIZED)


class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.all().order_by('-created_at')
    serializer_class = ProductSerializer
    permission_classes = [permissions.AllowAny]

    def perform_create(self, serializer):
        serializer.save()


class OrderViewSet(viewsets.ModelViewSet):
    queryset = Order.objects.all().order_by('-created_at')
    serializer_class = OrderSerializer
    permission_classes = [permissions.AllowAny]

    def perform_create(self, serializer):
        product = serializer.validated_data.get('product')
        quantity = serializer.validated_data.get('quantity', 1)
        total_price = serializer.validated_data.get('total_price')
        if not total_price and product:
            total_price = product.price * quantity
        serializer.save(total_price=total_price)


class SecurityLogViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = SecurityLog.objects.all().order_by('-created_at')
    serializer_class = SecurityLogSerializer
    permission_classes = [permissions.AllowAny]
    pagination_class = None


class ChatMessageViewSet(viewsets.ModelViewSet):
    queryset = ChatMessage.objects.all().order_by('created_at')
    serializer_class = ChatMessageSerializer
    permission_classes = [permissions.AllowAny]

    def perform_create(self, serializer):
        instance = serializer.save()

        # If customer sends a bargain offer, auto-generate a sales response if no live sales rep is actively typing
        if instance.sender_role == 'customer' and instance.topic == 'bargain' and instance.offer_price:
            offered = float(instance.offer_price)
            product = instance.product
            orig_price = float(product.price) if product else offered * 1.2
            
            # Simple intelligent bargaining rule: if offer is >= 85% of original price, salesperson accepts!
            if offered >= (orig_price * 0.85):
                reply_text = f"Deal accepted! 🎉 I can approve your discounted offer of ${offered:.2f} for {product.name if product else 'this item'}. You can now proceed to checkout at this special rate!"
                status_reply = 'accepted'
            else:
                counter = round(orig_price * 0.90, 2)
                reply_text = f"Thank you for the offer! The lowest our distribution center can authorize for this hardware is ${counter:.2f}. Would that work for your dispatch order?"
                status_reply = 'declined'

            ChatMessage.objects.create(
                sender_name="Alex (Sales Representative)",
                sender_role="sales",
                message=reply_text,
                topic="bargain",
                product=product,
                offer_price=instance.offer_price,
                offer_status=status_reply
            )

        elif instance.sender_role == 'customer' and instance.topic == 'delivery':
            ChatMessage.objects.create(
                sender_name="Dispatcher Dave (Logistics)",
                sender_role="sales",
                message="Checking with warehouse control... Your parcel is packaged in Bay 4 and scheduled for courier pickup. Estimated ETA is 2-4 hours!",
                topic="delivery",
                order=instance.order,
                offer_status='none'
            )
