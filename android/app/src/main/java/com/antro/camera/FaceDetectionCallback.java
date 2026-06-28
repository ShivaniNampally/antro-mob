package com.antro.camera;

import android.graphics.Bitmap;
import com.google.mlkit.vision.face.Face;

// Interface for face detection status callbacks
public interface FaceDetectionCallback {
    
    // Called when a face is properly located and positioned
    void onFaceLocated(Face face);
    
    // Called when no face is detected or face is not properly positioned
    void onFaceNotLocated();
    
    // Called for each frame that contains a face (for real-time analysis)
    void onFaceAnalysis(Face face, int imageWidth, int imageHeight);
    
    // Called when eye status changes
    void onEyeStatusChanged(boolean leftEyeOpen, boolean rightEyeOpen);
    
    // Called when smile probability changes
    void onSmileDetected(float smileProbability);
} 