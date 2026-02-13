import cv2
import numpy as np
from pathlib import Path
from ultralytics import YOLO

class YOLOService:
    def __init__(self):
        # Get the current file's directory
        current_dir = Path(__file__).parent.parent
        
        # Load class names (YOLO uses COCO classes in same order)
        self.classFile = str(current_dir / 'src/dataset/coco.names')
        with open(self.classFile, 'rt') as f:
            self.classNames = f.read().rstrip('\n').split('\n')

        # Load average sizes for distance calculation
        self.average_sizes_file = str(current_dir / 'src/dataset/average_sizes.txt')
        self.average_sizes = {}
        with open(self.average_sizes_file, 'rt') as f:
            for line in f:
                obj, size = line.strip().split(',')
                self.average_sizes[obj.strip()] = float(size.strip())

        # Load YOLO model (yolov8n.pt = nano, yolov8s.pt = small, yolov8m.pt = medium)
        # Using nano for speed, can upgrade to 's' or 'm' for better accuracy
        self.model = YOLO('yolov8n.pt')
        self.conf_threshold = 0.4  # Confidence threshold
        self.focal_length = 615

    def calculate_distance(self, object_width, real_width):
        """Calculate distance using focal length and object width"""
        return (real_width * self.focal_length) / (object_width + 1e-6)

    def get_position(self, frame_width, center_x):
        """Determine position in frame (left, center, right)"""
        if center_x < frame_width // 3:
            return "left"
        elif center_x < 2 * (frame_width // 3):
            return "center"
        else:
            return "right"

    def detect_objects(self, frame):
        """Detect all objects in frame using YOLO"""
        frame_height, frame_width = frame.shape[:2]
        
        # Run YOLO inference
        results = self.model(frame, conf=self.conf_threshold, verbose=False)
        
        objects = []
        persons = []
        person_count = 0
        
        # Process results
        for result in results:
            boxes = result.boxes
            for box in boxes:
                # Get bounding box coordinates
                x1, y1, x2, y2 = map(int, box.xyxy[0].tolist())
                w = x2 - x1
                h = y2 - y1
                center_x = (x1 + x2) / 2
                
                # Get class ID and confidence
                class_id = int(box.cls[0])
                confidence = float(box.conf[0])
                
                # Get class name (YOLO uses COCO classes, 0-indexed)
                if class_id < len(self.classNames):
                    label = self.classNames[class_id].lower()
                else:
                    continue
                
                # Debug: print all detections
                print(f"YOLO Detected: {label} with confidence {confidence:.2f}")
                
                # Calculate distance
                distance = None
                if label in self.average_sizes:
                    # Use width for distance calculation
                    real_width = self.average_sizes[label]
                    distance = self.calculate_distance(w, real_width)
                else:
                    print(f"Warning: {label} not found in average_sizes, distance will be None")
                
                # Get position
                position = self.get_position(frame_width, center_x)
                
                # Create detection object
                detection = {
                    "label": label,
                    "confidence": confidence,
                    "position": position,
                    "distance": f"{distance:.1f}m" if distance else None,
                    "box": [x1, y1, x2, y2]
                }
                
                # Separate persons from other objects
                if class_id == 0:  # Person class in YOLO/COCO
                    person_count += 1
                    detection["label"] = f"Person {person_count}"
                    persons.append(detection)
                else:
                    objects.append(detection)
        
        print(f"YOLO Total objects detected: {len(objects)}, Persons: {person_count}")
        
        return {
            "objects": objects,
            "persons": persons,
            "person_count": person_count,
            "frame_height": frame_height,
            "frame_width": frame_width
        }
