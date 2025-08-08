from django.urls import path
from .views import RegisterView, LoginView, LanguageView

urlpatterns = [
    path('auth/register/', RegisterView.as_view()),
    path('auth/login/', LoginView.as_view()),
    path('profile/language/', LanguageView.as_view(), name='language'),
]
