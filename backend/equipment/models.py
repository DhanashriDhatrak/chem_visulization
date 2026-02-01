from django.db import models


class Dataset(models.Model):
    name = models.CharField(max_length=255)
    summary = models.JSONField()
    data = models.JSONField(default=list)   # 🔥 RAW CSV ROWS
    uploaded_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name
