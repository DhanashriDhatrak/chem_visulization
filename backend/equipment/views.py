import pandas as pd
from rest_framework.decorators import api_view
from rest_framework.response import Response

from .models import Dataset


@api_view(["POST"])
def upload_csv(request):
    file = request.FILES.get("file")
    if not file:
        return Response({"error": "No file uploaded"}, status=400)

    df = pd.read_csv(file)

    # 🔥 SUMMARY
    summary = {
        "total_equipments": len(df),
        "average_flowrate": float(df["Flowrate"].mean()),
        "average_pressure": float(df["Pressure"].mean()),
        "average_temperature": float(df["Temperature"].mean()),
        "equipment_type_distribution": df["Type"].value_counts().to_dict(),
    }

    # 🔥 RAW ROW DATA (THIS FIXES BARPLOT)
    raw_data = df.to_dict(orient="records")

    Dataset.objects.create(
        name=file.name,
        summary=summary,
        data=raw_data,
    )

    return Response({"message": "Uploaded successfully"})


@api_view(["GET"])
def list_datasets(request):
    datasets = Dataset.objects.order_by("uploaded_at")

    response = []
    for d in datasets:
        response.append({
            "name": d.name,
            "summary": d.summary,
            "data": d.data,          # 🔥 SEND RAW DATA
            "uploaded_at": d.uploaded_at,
        })

    return Response(response)
