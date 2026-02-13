
from flask import Flask
from flask_cors import CORS
from routes.person_route import person_bp
from routes.object_route import object_bp
from routes.profile_route import profile_bp
# from routes.translation_route import translation_bp
from routes.speech import bp as speech_bp
from routes.detection import yolo_bp

app = Flask(__name__)
CORS(app, resources={
    r"/*": {
        "origins": "*",
        "methods": ["GET", "POST", "OPTIONS"],
        "allow_headers": ["Content-Type"]
    }
})

# Register individual route blueprints
app.register_blueprint(person_bp, url_prefix='/api')
app.register_blueprint(object_bp)  # Remove url_prefix to match the frontend request
app.register_blueprint(profile_bp, url_prefix='/api')
# app.register_blueprint(translation_bp, url_prefix='/api')
app.register_blueprint(speech_bp, url_prefix='/api')  # Add speech blueprint with /api prefix
app.register_blueprint(yolo_bp, url_prefix='/api/yolo')  # YOLO detection endpoints

@app.route('/')
def home():
    return "AI Vision Backend is Running!", 200

if __name__ == '__main__':
    # host='0.0.0.0' acts as a gateway, allowing other devices (your phone)
    # on the network to connect to this computer.
    app.run(debug=True, port=5000, host='0.0.0.0')
