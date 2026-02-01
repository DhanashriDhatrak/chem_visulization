from django.urls import path
from .views import upload_csv, list_datasets

urlpatterns = [
    path("upload/", upload_csv),
    path("datasets/", list_datasets),
]
