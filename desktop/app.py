import sys
import requests
from collections import Counter

from PyQt5.QtWidgets import (
    QApplication, QWidget, QVBoxLayout, QPushButton,
    QListWidget, QFileDialog, QMessageBox, QLabel
)

import matplotlib.pyplot as plt
from matplotlib.backends.backend_qt5agg import FigureCanvasQTAgg as FigureCanvas

API_BASE = "http://127.0.0.1:8000/api"


class ChemicalVisualizer(QWidget):
    def __init__(self):
        super().__init__()
        self.setWindowTitle("Chemical Equipment Visualizer")
        self.setGeometry(200, 100, 900, 600)

        self.datasets = []

        layout = QVBoxLayout()

        title = QLabel("Chemical Equipment Desktop Visualizer")
        title.setStyleSheet("font-size:18px;font-weight:bold;")
        layout.addWidget(title)

        self.upload_btn = QPushButton("Upload CSV File")
        self.upload_btn.clicked.connect(self.upload_csv)
        layout.addWidget(self.upload_btn)

        self.dataset_list = QListWidget()
        self.dataset_list.itemClicked.connect(self.show_barplot)
        layout.addWidget(self.dataset_list)

        # Matplotlib setup
        self.figure = plt.figure()
        self.canvas = FigureCanvas(self.figure)
        layout.addWidget(self.canvas)

        self.setLayout(layout)

        self.fetch_datasets()

    # -------------------------------
    # FETCH DATASETS FROM BACKEND
    # -------------------------------
    def fetch_datasets(self):
        try:
            res = requests.get(f"{API_BASE}/datasets/")
            if res.status_code != 200:
                raise Exception("API Error")

            self.datasets = res.json()
            self.dataset_list.clear()

            for d in self.datasets:
                self.dataset_list.addItem(d["name"])

        except Exception as e:
            QMessageBox.critical(self, "Error", str(e))

    # -------------------------------
    # UPLOAD CSV
    # -------------------------------
    def upload_csv(self):
        file_path, _ = QFileDialog.getOpenFileName(
            self, "Select CSV File", "", "CSV Files (*.csv)"
        )

        if not file_path:
            return

        try:
            with open(file_path, "rb") as f:
                files = {"file": f}
                res = requests.post(f"{API_BASE}/upload/", files=files)

            if res.status_code != 200:
                raise Exception("Upload failed")

            QMessageBox.information(self, "Success", "File uploaded successfully")
            self.fetch_datasets()

            # auto select last dataset
            if self.datasets:
                last = len(self.datasets) - 1
                self.dataset_list.setCurrentRow(last)
                self.show_barplot(self.dataset_list.item(last))

        except Exception as e:
            QMessageBox.critical(self, "Error", str(e))

    # -------------------------------
    # BARPLOT (ONLY TYPE COLUMN)
    # -------------------------------
    def show_barplot(self, item):
        if not item:
            return

        index = self.dataset_list.currentRow()
        dataset = self.datasets[index]

        raw_data = dataset.get("data", [])

        if not raw_data:
            QMessageBox.warning(self, "No Data", "Dataset has no raw data")
            return

        # 🔥 ONLY ONE COLUMN: Type
        types = [row["Type"] for row in raw_data if "Type" in row]
        counts = Counter(types)

        labels = list(counts.keys())       # Pump, Compressor, Valve
        values = list(counts.values())

        self.figure.clear()
        ax = self.figure.add_subplot(111)

        ax.bar(labels, values, color=["#4CAF50", "#2196F3", "#FF9800"])
        ax.set_title("Equipment Type Distribution")
        ax.set_xlabel("Equipment Type")
        ax.set_ylabel("Count")

        self.canvas.draw()


# -------------------------------
# MAIN
# -------------------------------
if __name__ == "__main__":
    app = QApplication(sys.argv)
    window = ChemicalVisualizer()
    window.show()
    sys.exit(app.exec_())
