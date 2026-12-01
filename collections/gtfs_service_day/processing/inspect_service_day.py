"""Map scheduled stops for one service date in a small fixed-time GTFS feed."""

import csv
from datetime import datetime
from io import TextIOWrapper
import re
from zipfile import ZipFile

from qgis.PyQt.QtCore import QVariant
from qgis.core import (
    QgsCoordinateReferenceSystem, QgsFeature, QgsFeatureSink, QgsField, QgsFields,
    QgsGeometry, QgsPointXY, QgsProcessingAlgorithm, QgsProcessingException,
    QgsProcessingParameterFeatureSink, QgsProcessingParameterFile,
    QgsProcessingParameterString, QgsWkbTypes,
)


def rows(archive, name):
    with archive.open(name) as raw, TextIOWrapper(raw, encoding="utf-8-sig", newline="") as stream:
        return list(csv.DictReader(stream))


def seconds(value):
    match = re.fullmatch(r"(\d{1,2}):([0-5]\d):([0-5]\d)", value)
    if match:
        h, m, s = map(int, match.groups())
        return 3600 * h + 60 * m + s
    return None


def services(archive, day):
    active = set()
    date = datetime.strptime(day, "%Y%m%d")
    if "calendar.txt" in archive.namelist():
        weekday = ("monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday")[date.weekday()]
        for row in rows(archive, "calendar.txt"):
            if row["start_date"] <= day <= row["end_date"] and row[weekday] == "1":
                active.add(row["service_id"])
    if "calendar_dates.txt" in archive.namelist():
        for row in rows(archive, "calendar_dates.txt"):
            if row["date"] == day:
                if row["exception_type"] == "1":
                    active.add(row["service_id"])
                elif row["exception_type"] == "2":
                    active.discard(row["service_id"])
    return active


class InspectServiceDay(QgsProcessingAlgorithm):
    def name(self):
        return "inspect_service_day"

    def displayName(self):
        return "Map stops on one GTFS service day"

    def group(self):
        return "Transit workshops"

    def groupId(self):
        return "transit_workshops"

    def createInstance(self):
        return InspectServiceDay()

    def shortHelpString(self):
        return ("Choose a small fixed-schedule GTFS ZIP with ordinary stop IDs, stop coordinates and explicit times. "
                "Enter a service date (YYYYMMDD). The point layer preserves the original time, trip and stop sequence. "
                "Elapsed minutes run from the first departure. Going backwards marks the trip for review; "
                "a clock label alone cannot confirm a midnight rollover. Frequency and on-demand schedules are outside this exercise.")

    def initAlgorithm(self, config=None):
        self.addParameter(QgsProcessingParameterFile("FEED", "GTFS schedule ZIP", extension="zip"))
        self.addParameter(QgsProcessingParameterString("DAY", "Service date (YYYYMMDD)", defaultValue="20261204"))
        self.addParameter(QgsProcessingParameterFeatureSink("OUTPUT", "Stops on the selected service day"))

    def processAlgorithm(self, parameters, context, feedback):
        path = self.parameterAsFile(parameters, "FEED", context)
        day = self.parameterAsString(parameters, "DAY", context)
        fields = QgsFields()
        for key, kind in (("service_day", QVariant.String), ("service_id", QVariant.String), ("trip_id", QVariant.String),
                          ("stop_id", QVariant.String), ("sequence", QVariant.Int), ("arrival", QVariant.String),
                          ("departure", QVariant.String), ("elapsed_min", QVariant.Double), ("check", QVariant.String)):
            fields.append(QgsField(key, kind))
        sink, dest = self.parameterAsSink(parameters, "OUTPUT", context, fields, QgsWkbTypes.Point, QgsCoordinateReferenceSystem("EPSG:4326"))
        if sink is None:
            raise QgsProcessingException("Choose a writable point layer.")
        with ZipFile(path) as archive:
            if "frequencies.txt" in archive.namelist() and rows(archive, "frequencies.txt"):
                raise QgsProcessingException("This exercise requires a fixed schedule; frequency departures need expansion.")
            active = services(archive, day)
            trips = {r["trip_id"]: r["service_id"] for r in rows(archive, "trips.txt") if r["service_id"] in active}
            stops = {r["stop_id"]: r for r in rows(archive, "stops.txt")}
            selected = {}
            for row in rows(archive, "stop_times.txt"):
                if row["trip_id"] in trips:
                    selected.setdefault(row["trip_id"], []).append(row)
        for trip_id, entries in selected.items():
            if feedback.isCanceled():
                break
            entries.sort(key=lambda r: int(r["stop_sequence"]))
            if len({int(r["stop_sequence"]) for r in entries}) != len(entries):
                raise QgsProcessingException("Duplicate stop sequence on " + trip_id)
            times = [(seconds(r["arrival_time"]), seconds(r["departure_time"])) for r in entries]
            ordered = [v for pair in times for v in pair]
            good = all(v is not None for v in ordered) and all(a <= b for a, b in zip(ordered, ordered[1:]))
            for index, (row, (arrival, _)) in enumerate(zip(entries, times)):
                stop = stops.get(row["stop_id"])
                if not stop or not stop.get("stop_lat") or not stop.get("stop_lon"):
                    raise QgsProcessingException("Missing a stop point on " + trip_id)
                feature = QgsFeature(fields)
                feature.setGeometry(QgsGeometry.fromPointXY(QgsPointXY(float(stop["stop_lon"]), float(stop["stop_lat"]))))
                elapsed = (0 if index == 0 else (arrival - times[0][1]) / 60) if good else None
                feature.setAttributes([day, trips[trip_id], trip_id, row["stop_id"], int(row["stop_sequence"]),
                                       row["arrival_time"], row["departure_time"], elapsed, "Scheduled" if good else "Review times"])
                if not sink.addFeature(feature, QgsFeatureSink.FastInsert):
                    raise QgsProcessingException("Could not save the stop layer.")
        return {"OUTPUT": dest}
