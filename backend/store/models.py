from django.db import models
from django.contrib.auth.models import User


class Product(models.Model):
    name = models.CharField(max_length=200, verbose_name="Goods name")
    description = models.TextField(blank=True, verbose_name="Description")
    price = models.DecimalField(max_digits=10, decimal_places=2, verbose_name="Price")
    quantity = models.IntegerField(default=0, verbose_name="Stock quantity")
    image = models.ImageField(upload_to='products/', blank=True, null=True, verbose_name="Image")
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Created at")

    class Meta:
        verbose_name = "Good"
        verbose_name_plural = "Goods"

    def __str__(self):
        return self.name


class Order(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('paid', 'Paid'),
        ('shipped', 'Shipped'),
        ('delivered', 'Delivered'),
        ('cancelled', 'Cancelled'),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE, verbose_name="Customer")
    product = models.ForeignKey(Product, on_delete=models.CASCADE, verbose_name="Good")
    quantity = models.IntegerField(verbose_name="Quantity")
    total_price = models.DecimalField(max_digits=10, decimal_places=2, verbose_name="Total price")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending', verbose_name="Status")
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Created at")
    paid_at = models.DateTimeField(blank=True, null=True, verbose_name="Paid at")

    class Meta:
        verbose_name = "Order"
        verbose_name_plural = "Orders"

    def __str__(self):
        return f"Order {self.id} - {self.product.name}"


class SecurityLog(models.Model):
    """Log security-related events for admin panel."""
    EVENT_CHOICES = [
        ('login', 'Login attempt'),
        ('logout', 'Logout'),
        ('failed_login', 'Failed login'),
        ('permission_denied', 'Permission denied'),
        ('order_create', 'Order created'),
        ('order_update', 'Order updated'),
    ]

    user = models.ForeignKey(User, on_delete=models.SET_NULL, blank=True, null=True, verbose_name="User")
    event_type = models.CharField(max_length=30, choices=EVENT_CHOICES, verbose_name="Event type")
    description = models.TextField(blank=True, verbose_name="Description")
    ip_address = models.GenericIPAddressField(blank=True, null=True, verbose_name="IP address")
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Created at")

    class Meta:
        verbose_name = "Security log"
        verbose_name_plural = "Security logs"
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.get_event_type_display()} - {self.created_at}"


class UserProfile(models.Model):
    ROLE_CHOICES = [
        ('customer', 'Customer'),
        ('sales', 'Sales Person'),
        ('admin', 'Admin'),
    ]

    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='customer')
    phone = models.CharField(max_length=30, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.user.username} ({self.get_role_display()})"


class ChatMessage(models.Model):
    TOPIC_CHOICES = [
        ('general', 'General Inquiry'),
        ('bargain', 'Price Bargaining'),
        ('delivery', 'Delivery Tracking'),
    ]

    STATUS_CHOICES = [
        ('none', 'Standard Message'),
        ('pending', 'Offer Pending Review'),
        ('accepted', 'Offer Accepted'),
        ('declined', 'Offer Declined'),
    ]

    sender = models.ForeignKey(User, on_delete=models.CASCADE, related_name='sent_messages', null=True, blank=True)
    sender_name = models.CharField(max_length=150, default='Anonymous')
    sender_role = models.CharField(max_length=20, default='customer')
    receiver = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='received_messages')
    message = models.TextField()
    topic = models.CharField(max_length=20, choices=TOPIC_CHOICES, default='general')
    product = models.ForeignKey(Product, on_delete=models.SET_NULL, null=True, blank=True, related_name='chat_bargains')
    order = models.ForeignKey(Order, on_delete=models.SET_NULL, null=True, blank=True, related_name='chat_inquiries')
    offer_price = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    offer_status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='none')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['created_at']

    def __str__(self):
        return f"[{self.topic}] {self.sender_name}: {self.message[:30]}"
