from flask import Blueprint, request, jsonify
import cv2
import numpy as np
import base64
from services.yolo_service import YOLOService

yolo_bp = Blueprint('yolo', __name__)
yolo_service = YOLOService()

@yolo_bp.route('/detect', methods=['POST', 'OPTIONS'])
def yolo_detect():
    """YOLO-based detection endpoint that detects all objects and persons"""
    if request.method == 'OPTIONS':
        return '', 204
        
    try:
        print("DEBUG: Received detect request")
        data = request.json
        if not data:
            print("DEBUG: No JSON data received")
            return jsonify({"error": "No JSON data"}), 400
            
        if 'frame' not in data:
            print("DEBUG: 'frame' key missing in JSON")
            return jsonify({"error": "No frame provided"}), 400
            
        image_data = data['frame']
        print(f"DEBUG: Frame data length: {len(image_data)}")
        
        # Remove data URI header(s) if present
        # Using a loop to handle potential double-headers (e.g. data:image...,data:image...,raw_data)
        while image_data.startswith('data:image') and ',' in image_data:
            print("DEBUG: Found data URI header, stripping it")
            image_data = image_data.split(',', 1)[1]
            
        # Ensure correct padding for base64 decoding
        missing_padding = len(image_data) % 4
        if missing_padding:
            print(f"DEBUG: Missing padding: {missing_padding}. Adding padding.")
            image_data += '=' * (4 - missing_padding)
            
        try:
            image_bytes = base64.b64decode(image_data)
            print(f"DEBUG: Decoded bytes length: {len(image_bytes)}")
        except Exception as e:
            print(f"DEBUG: Base64 decode error: {e}")
            return jsonify({"error": "Invalid base64"}), 400
        
        nparr = np.frombuffer(image_bytes, np.uint8)
        frame = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        if frame is None:
            print("DEBUG: cv2.imdecode returned None. Image data might be corrupt.")
            return jsonify({"error": "Failed to decode image"}), 400
        
        print("DEBUG: Image decoded successfully. Running YOLO...")
        result = yolo_service.detect_objects(frame)
        print("DEBUG: YOLO detection complete.")
        return jsonify(result)
        
    except Exception as e:
        print(f"Error in yolo_detect: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500

@yolo_bp.route('/detect_objects', methods=['POST', 'OPTIONS'])
def yolo_detect_objects():
    """YOLO endpoint that returns only objects (excluding persons)"""
    if request.method == 'OPTIONS':
        return '', 204
        
    try:
        data = request.json
        image_data = data['frame']
        
        # Remove data URI header if present
        if ',' in image_data:
            image_data = image_data.split(',')[1]
            
        # Ensure correct padding
        missing_padding = len(image_data) % 4
        if missing_padding:
            image_data += '=' * (4 - missing_padding)

        image_bytes = base64.b64decode(image_data)
        
        nparr = np.frombuffer(image_bytes, np.uint8)
        frame = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        if frame is None:
            return jsonify({"error": "Failed to decode image"}), 400
        
        result = yolo_service.detect_objects(frame)
        # Return only objects, not persons
        return jsonify({
            "objects": result["objects"],
            "frame_height": result["frame_height"],
            "frame_width": result["frame_width"]
        })
        
    except Exception as e:
        print(f"Error in yolo_detect_objects: {str(e)}")
        return jsonify({"error": str(e)}), 500

@yolo_bp.route('/detect_persons', methods=['POST', 'OPTIONS'])
def yolo_detect_persons():
    """YOLO endpoint that returns only persons"""
    if request.method == 'OPTIONS':
        return '', 204
        
    try:
        data = request.json
        image_data = data['frame']
        
        # Remove data URI header if present
        if ',' in image_data:
            image_data = image_data.split(',')[1]
            
        # Ensure correct padding
        missing_padding = len(image_data) % 4
        if missing_padding:
            image_data += '=' * (4 - missing_padding)

        image_bytes = base64.b64decode(image_data)
        
        nparr = np.frombuffer(image_bytes, np.uint8)
        frame = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        if frame is None:
            return jsonify({"error": "Failed to decode image"}), 400
        
        result = yolo_service.detect_objects(frame)
        # Return only persons
        return jsonify({
            "persons": result["persons"],
            "person_count": result["person_count"],
            "frame_height": result["frame_height"],
            "frame_width": result["frame_width"]
        })
        
    except Exception as e:
        print(f"Error in yolo_detect_persons: {str(e)}")
        return jsonify({"error": str(e)}), 500
