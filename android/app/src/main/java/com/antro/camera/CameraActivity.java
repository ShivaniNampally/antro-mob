package com.antro.camera;

import android.Manifest;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.media.Image;
import android.os.Build;
import android.os.Bundle;
// Removed Android speech imports - using only Vosk for better device compatibility
import android.util.Log;
import android.view.View;
import android.widget.ProgressBar;
import android.widget.TextView;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.appcompat.app.AppCompatActivity;
import androidx.camera.core.CameraSelector;
import androidx.camera.core.ImageAnalysis;
import androidx.camera.core.ImageProxy;
import androidx.camera.core.Preview;
import androidx.camera.lifecycle.ProcessCameraProvider;
import androidx.camera.view.PreviewView;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;

import com.google.common.util.concurrent.ListenableFuture;
import com.google.mlkit.vision.common.InputImage;
import com.google.mlkit.vision.face.Face;
import com.google.mlkit.vision.face.FaceDetection;
import com.google.mlkit.vision.face.FaceDetector;
import com.google.mlkit.vision.face.FaceDetectorOptions;

import org.json.JSONObject;
import org.vosk.Model;
import org.vosk.Recognizer;
import org.vosk.android.SpeechService;
import org.vosk.android.StorageService;

import java.util.List;
// Removed Locale import - no longer needed without Android SpeechRecognizer
import java.util.Random;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import android.app.Activity;
import android.graphics.Rect;
import com.antro.R;
import android.util.TypedValue;
import androidx.camera.core.ImageCapture;
import androidx.camera.core.ImageCaptureException;
import androidx.core.content.FileProvider;

public class CameraActivity extends AppCompatActivity implements FaceDetectionCallback {

    private PreviewView previewView;
    private ProgressBar progressRing;
    private TextView titleText;
    private TextView stepNumberView, instructionView;
    private FaceBoxOverlay faceBoxOverlay;
    private CircleMaskOverlay circleMaskOverlay;

    private ExecutorService cameraExecutor;
    private FaceDetector faceDetector;
    private ImageCapture imageCapture;
    // Removed SpeechRecognizer - using only Vosk for better device compatibility

    private enum LivenessStep {
        HUMAN_VERIFICATION,  // Step 1
        TURN_HEAD,           // Step 2: left and right
        BLINK,               // Step 3
        ZOOM,                // Step 4: in and out
        SPEAK_OTP,           // Step 5
        CAPTURE_SELFIE       // Step 6
    }

    private LivenessStep currentStep = LivenessStep.HUMAN_VERIFICATION;
    private static final int TOTAL_STEPS = 6;
    private String currentOtp = "";
    private boolean isOtpVerified = false; // Prevent dual completion
    private boolean isCompletingVerification = false; // Prevent multiple completion calls

    // State for combined steps
    private boolean headLeftDone = false;
    private boolean headRightDone = false;
    private boolean zoomOutDone = false; // First: zoom OUT (move back)
    private boolean zoomInDone = false;  // Second: zoom IN (return to position)
    private float lastFaceSize = 0f; // Stores distance in cm (renamed from face size)
    private java.util.ArrayList<Float> distanceHistory = new java.util.ArrayList<>(); // For smoothing
    private static final int DISTANCE_HISTORY_SIZE = 5; // Number of readings to average
    private float lastHeadY = 0f;

    // Blink detection variables
    private int blinkCount = 0;
    private boolean wasEyesOpen = true;

    // Face validation thresholds
    // DISTANCE + BOUNDS HYBRID APPROACH - Real-world distances with coordinate validation
    
    // Distance-based validation (in centimeters)
    private static final float OPTIMAL_DISTANCE_CM = 120.0f;
    private static final float MIN_DISTANCE_CM = 80.0f;
    private static final float MAX_DISTANCE_CM = 200.0f; // Increased to allow zoom out to 160cm+
    private static final float AVERAGE_FACE_WIDTH_CM = 15.0f; // Average human face width
    
    // Step-specific distance ranges
    private static final float STRICT_MIN_DISTANCE_CM = 100.0f; // Steps 1,3,6
    private static final float STRICT_MAX_DISTANCE_CM = 140.0f; // Steps 1,3,6
    private static final float MOVEMENT_MIN_DISTANCE_CM = 70.0f; // Steps 2,5
    private static final float MOVEMENT_MAX_DISTANCE_CM = 200.0f; // Steps 2,5 - allow full zoom range
    private static final float ZOOM_MAX_DISTANCE_CM = 200.0f; // Step 4 zoom - very relaxed for movement
    
    // Coordinate validation thresholds (simplified)
    private static final float FACE_CENTER_TOLERANCE = 0.25f; // 25% tolerance from center
    
    // INDIVIDUAL STEP PADDING/MARGIN SETTINGS - Fully Customizable
    // Each step has its own margin requirements based on its purpose:
    // - Hair margin: minimum space above face (prevents hair cut-off)
    // - Chin margin: minimum space below face (ensures chin/mouth visible)
    // - Side margins: minimum space on left/right (prevents profile cut-off)
    
    // Step 1: Human Verification (Strict - establish baseline)
    private static final float STEP1_HAIR_MARGIN = 0.05f; // 40% - ensure full face visible
    private static final float STEP1_CHIN_MARGIN = 0.05f; // 5% - chin must be visible
    private static final float STEP1_LEFT_MARGIN = 0.05f; // 20% - left side must be visible
    private static final float STEP1_RIGHT_MARGIN = 0.05f; // 20% - right side must be visible
    
    // Step 2: Turn Head (Relaxed - allow movement)
    private static final float STEP2_HAIR_MARGIN = 0.05f; // 5% - relaxed for head turning
    private static final float STEP2_CHIN_MARGIN = 0.05f; // 2% - very relaxed
    private static final float STEP2_LEFT_MARGIN = 0.05f; // 2% - very relaxed for turning
    private static final float STEP2_RIGHT_MARGIN = 0.05f; // 2% - very relaxed for turning
    
    // Step 3: Blink (Moderate - static but relaxed)
    private static final float STEP3_HAIR_MARGIN = 0.05f; // 40% - moderate requirement
    private static final float STEP3_CHIN_MARGIN = 0.05f; // 5% - moderate requirement
    private static final float STEP3_LEFT_MARGIN = 0.05f; // 20% - moderate requirement
    private static final float STEP3_RIGHT_MARGIN = 0.05f; // 20% - moderate requirement
    
    // Step 4: Zoom (Ultra Relaxed - only check if completely out of frame)
    private static final float STEP4_HAIR_MARGIN = 0.05f; // 1% - minimal
    private static final float STEP4_CHIN_MARGIN = 0.05f; // 1% - minimal
    private static final float STEP4_LEFT_MARGIN = 0.05f; // 1% - minimal
    private static final float STEP4_RIGHT_MARGIN = 0.05f; // 1% - minimal
    
    // Step 5: Speak OTP (Moderate - comfortable for speaking)
    private static final float STEP5_HAIR_MARGIN = 0.05f; // 40% - comfortable positioning
    private static final float STEP5_CHIN_MARGIN = 0.05f; // 5% - mouth must be visible
    private static final float STEP5_LEFT_MARGIN = 0.05f; // 20% - stable positioning
    private static final float STEP5_RIGHT_MARGIN = 0.05f; // 20% - stable positioning

    private int completedSteps = 0;

    // FACE COUNT CONTINUITY VALIDATION - Anti-cheating security
    private boolean sessionActive = false;
    private int consecutiveInvalidFrames = 0;
    private static final int MAX_INVALID_FRAMES = 8; // Allow 8 bad frames (~0.5 seconds) before rejection
    private static final int WARNING_FRAMES = 4; // Show warning after 4 bad frames

    private boolean pendingSpeechStart = false;

    private static final int PERMISSIONS_REQUEST_CODE = 1001;
    private static final String[] REQUIRED_PERMISSIONS = new String[] {
        Manifest.permission.CAMERA,
        Manifest.permission.RECORD_AUDIO
    };

    private Model model;
    private SpeechService speechService;

    // Face analysis state variables (similar to reference)
    private boolean lastLeftEyeOpen = true;
    private boolean lastRightEyeOpen = true;
    private float lastSmileProbability = 0.0f;
    private boolean isFaceProperlyLocated = false;

    // === SELFIE CAPTURE CONTROL ===
    private boolean selfieCancelled = false;   // set true when session resets so any in-flight capture is ignored
    private boolean selfieInProgress = false;  // prevent duplicate captures
    private int stableFrameCount = 0;
    private static final int REQUIRED_STABLE_FRAMES = 30; // ≈1 second at 30 fps

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_camera);

        previewView = findViewById(R.id.previewView);
        progressRing = findViewById(R.id.progressRing);
        progressRing.setMax(TOTAL_STEPS);
        stepNumberView = findViewById(R.id.stepNumber);
        instructionView = findViewById(R.id.instruction);
        titleText = findViewById(R.id.titleText);
        faceBoxOverlay = findViewById(R.id.faceBoxOverlay);
        circleMaskOverlay = findViewById(R.id.circleMaskOverlay);

        // Adjust sizes based on current screen so layout is responsive
        // adjustLayoutForScreenSize(); // temporarily disabled to fine-tune static XML

        cameraExecutor = Executors.newSingleThreadExecutor();

        FaceDetectorOptions options = new FaceDetectorOptions.Builder()
                .setPerformanceMode(FaceDetectorOptions.PERFORMANCE_MODE_ACCURATE)
                .setLandmarkMode(FaceDetectorOptions.LANDMARK_MODE_ALL)
                .setClassificationMode(FaceDetectorOptions.CLASSIFICATION_MODE_ALL)
                .setMinFaceSize(0.10f)
                .enableTracking()
                .build();

        faceDetector = FaceDetection.getClient(options);

        updateUI();

        if (!hasAllPermissions()) {
            instructionView.setText("All permissions are required for the app to function.");
            // Optionally, you can close the app or disable features here
        }
        // Removed Android SpeechRecognizer - using only Vosk for better device compatibility

        startCamera();
    }

    /**
     * Ensures that the square camera preview (and related overlays) scale proportionally to the
     * device's screen size while maintaining the original visual appearance. The preview takes up
     * 80% of the smaller screen dimension. The circular progress ring is scaled to 140% of the
     * preview so it retains the same relative thickness/margin as the original 510 dp vs 360 dp
     * layout.
     */
    private void adjustLayoutForScreenSize() {
        android.util.DisplayMetrics dm = new android.util.DisplayMetrics();
        getWindowManager().getDefaultDisplay().getMetrics(dm);

        int screenWidth = dm.widthPixels;
        int screenHeight = dm.heightPixels;
        int baseSize = (int) (Math.min(screenWidth, screenHeight) * 0.95f); // 95% of smaller dim

        // Helper to set width & height simultaneously
        java.util.function.Consumer<android.view.View> squareSetter = (view) -> {
            android.view.ViewGroup.LayoutParams lp = view.getLayoutParams();
            lp.width = baseSize;
            lp.height = baseSize;
            view.setLayoutParams(lp);
        };

        squareSetter.accept(previewView);
        squareSetter.accept(faceBoxOverlay);
        squareSetter.accept(circleMaskOverlay);

        // Scale the progress ring slightly larger to preserve visual ratio (360dp➝510dp ≈ 1.5)
        int ringSize = (int) (baseSize * 1.46f);
        android.view.ViewGroup.LayoutParams ringLp = progressRing.getLayoutParams();
        ringLp.width = ringSize;
        ringLp.height = ringSize;
        progressRing.setLayoutParams(ringLp);

        // Set guidance/instruction text width to 90% of screen width for better readability
        android.view.ViewGroup.LayoutParams instrLp = instructionView.getLayoutParams();
        instrLp.width = (int) (screenWidth * 0.9f);
        instructionView.setLayoutParams(instrLp);

        /* --------------------  Scale title like React-Native -------------------- */
        // React-Native uses a 414dp design baseline (see normalize.ts).  Match it here so
        // "Verify Your Identity" looks identical on every device.
        float deviceDpWidth = screenWidth / dm.density;
        float scale = deviceDpWidth / 414f;

        // Font size: 25 design-sp → scaled sp
        if (titleText != null) {
            titleText.setTextSize(TypedValue.COMPLEX_UNIT_SP, 25f * scale);

            // Top margin: 50 design-dp → scaled dp
            android.widget.FrameLayout.LayoutParams titleLp =
                    (android.widget.FrameLayout.LayoutParams) titleText.getLayoutParams();
            titleLp.topMargin = Math.round(50f * scale);
            titleText.setLayoutParams(titleLp);
        }

        /* -------------------- Position instruction below circle -------------------- */
        if (instructionView != null) {
            android.widget.FrameLayout.LayoutParams instrParams =
                    (android.widget.FrameLayout.LayoutParams) instructionView.getLayoutParams();

            // Compute top of circle (previewView is centered)
            int circleTop = (screenHeight - baseSize) / 2;
            instrParams.topMargin = circleTop + baseSize + Math.round(24f * scale);
            instructionView.setLayoutParams(instrParams);
        }

        /* -------------------- Scale and position step number -------------------- */
        if (stepNumberView != null) {
            stepNumberView.setTextSize(TypedValue.COMPLEX_UNIT_SP, 18f * scale);

            android.widget.FrameLayout.LayoutParams stepLp =
                    (android.widget.FrameLayout.LayoutParams) stepNumberView.getLayoutParams();

            // Place it just below the title with 16dp gap (scaled)
            stepLp.topMargin = Math.round((50f + 32f) * scale); // title top (50dp) + approx title height (16dp) + gap (16dp)
            stepNumberView.setLayoutParams(stepLp);
        }
    }

    private boolean hasAllPermissions() {
        for (String permission : REQUIRED_PERMISSIONS) {
            if (ContextCompat.checkSelfPermission(this, permission) != PackageManager.PERMISSION_GRANTED) {
                return false;
            }
        }
        return true;
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, @NonNull String[] permissions, @NonNull int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode == PERMISSIONS_REQUEST_CODE) {
            if (!hasAllPermissions()) {
                instructionView.setText("All permissions are required for the app to function.");
                // Optionally, you can close the app or disable features here
            }
        } else if (requestCode == 101) {
            if (grantResults.length > 0 && grantResults[0] == PackageManager.PERMISSION_GRANTED) {
                // Audio permission granted for Vosk
                if (pendingSpeechStart) {
                    pendingSpeechStart = false;
                    startSpeechRecognition();
                }
            }
        } else if (requestCode == 200) {
            if (grantResults.length > 0 && grantResults[0] == PackageManager.PERMISSION_GRANTED) {
                // Audio permission granted for Vosk
                if (pendingSpeechStart) {
                    pendingSpeechStart = false;
                    startSpeechRecognition();
                }
            }
        }
    }

    private void startCamera() {
        ListenableFuture<ProcessCameraProvider> cameraProviderFuture =
                ProcessCameraProvider.getInstance(this);

        cameraProviderFuture.addListener(() -> {
            try {
                ProcessCameraProvider cameraProvider = cameraProviderFuture.get();

                Preview preview = new Preview.Builder().build();
                CameraSelector cameraSelector = new CameraSelector.Builder()
                        .requireLensFacing(CameraSelector.LENS_FACING_FRONT)
                        .build();

                preview.setSurfaceProvider(previewView.getSurfaceProvider());

                ImageAnalysis imageAnalysis = new ImageAnalysis.Builder()
                        .setBackpressureStrategy(ImageAnalysis.STRATEGY_KEEP_ONLY_LATEST)
                        .build();

                imageCapture = new ImageCapture.Builder()
                        .setCaptureMode(ImageCapture.CAPTURE_MODE_MAXIMIZE_QUALITY)
                        .setJpegQuality(95) // High quality JPEG (0-100, default is 95)
                        .build();

                imageAnalysis.setAnalyzer(cameraExecutor, this::analyzeImage);

                cameraProvider.unbindAll();
                cameraProvider.bindToLifecycle(this, cameraSelector, preview, imageAnalysis, imageCapture);

            } catch (ExecutionException | InterruptedException e) {
                e.printStackTrace();
            }
        }, ContextCompat.getMainExecutor(this));
    }

    private void analyzeImage(@NonNull ImageProxy imageProxy) {
        Image mediaImage = imageProxy.getImage();
        if (mediaImage == null) {
            if (faceBoxOverlay != null) faceBoxOverlay.setFaceRect(null); // Clear overlay
            imageProxy.close();
            return;
        }

        InputImage inputImage = InputImage.fromMediaImage(mediaImage, imageProxy.getImageInfo().getRotationDegrees());

        faceDetector.process(inputImage)
                .addOnSuccessListener(faces -> {
                    // SECURITY CHECK: Face count continuity validation
                    String securityError = validateFaceContinuity(faces);
                    if (securityError != null) {
                        runOnUiThread(() -> instructionView.setText(securityError));
                        if (faceBoxOverlay != null) faceBoxOverlay.setFaceRect(null); // Clear overlay
                        imageProxy.close();
                        return;
                    }

                    if (faces.isEmpty()) {
                        if (currentStep == LivenessStep.HUMAN_VERIFICATION) {
                            runOnUiThread(() -> instructionView.setText("Step 1 failed. Please show your face."));
                        }
                        if (faceBoxOverlay != null) faceBoxOverlay.setFaceRect(null); // Clear overlay
                        imageProxy.close();
                        return;
                    }

                    Face face = faces.get(0);
                    // Update the overlay with the detected face bounding box using Firebase-style transformation
                    if (faceBoxOverlay != null) {
                        int imageWidth = imageProxy.getWidth();
                        int imageHeight = imageProxy.getHeight();

                        // ML Kit returns the bounding-box in the *sensor* coordinate system (prior to
                        // display rotation). If the image has been rotated 90° or 270° to appear
                        // upright on screen, we have to swap width/height so that the overlay can
                        // scale correctly. Otherwise the box appears "squeezed" or offset.
                        int rotation = imageProxy.getImageInfo().getRotationDegrees();
                        if (rotation == 90 || rotation == 270) {
                            int tmp = imageWidth;
                            imageWidth = imageHeight;
                            imageHeight = tmp;
                        }
                        // Set image source info for proper coordinate transformation
                        faceBoxOverlay.setImageSourceInfo(imageWidth, imageHeight, true); // true = front camera
                        // Use the raw bounding box - overlay will handle transformation
                        runOnUiThread(() -> faceBoxOverlay.setFaceRect(face.getBoundingBox()));

                        // ----- BOUND-CHECK AGAINST CIRCULAR MASK (320dp inside the 360dp preview) -----
                        // Only run when the overlay has been laid out to avoid division-by-zero.
                        int viewW = faceBoxOverlay.getWidth();
                        int viewH = faceBoxOverlay.getHeight();
                        if (viewW > 0 && viewH > 0) {
                            // Scale factors from image-space to view-space
                            float scaleX = viewW / (float) imageWidth;
                            float scaleY = viewH / (float) imageHeight;

                            // Convert bounding-box to view coordinates (mirrored for front camera)
                            float leftV  = viewW - face.getBoundingBox().right * scaleX; // mirror
                            float rightV = viewW - face.getBoundingBox().left  * scaleX;
                            float topV   = face.getBoundingBox().top    * scaleY;
                            float bottomV= face.getBoundingBox().bottom * scaleY;

                            // Ensure leftV < rightV after mirroring
                            if (leftV > rightV) {
                                float tmp = leftV;
                                leftV = rightV;
                                rightV = tmp;
                            }

                            // The circular mask has diameter 320dp while the preview is 360dp → margin = 20dp each side.
                            // Margin ratio = 20 / 360 ≈ 0.0556
                            float margin = viewW * 0.0556f;

                            boolean inside = leftV >= margin && topV >= margin && rightV <= (viewW - margin) && bottomV <= (viewH - margin);

                            if (!inside) {
                                resetAuthenticationSession("Face moved outside the circle – restart from Step 1.");
                                imageProxy.close();
                                return;
                            }
                        }
                    }

                    // Comprehensive face analysis (similar to reference code)
                    performFaceAnalysis(face, imageProxy.getWidth(), imageProxy.getHeight());

                    // Validate face positioning and size for all steps except during active head movements
                    String validationError = getFaceValidationError(face, imageProxy.getWidth(), imageProxy.getHeight(), currentStep);
                    if (validationError != null) {
                        runOnUiThread(() -> instructionView.setText(validationError));
                        onFaceNotLocated(); // Callback for improper positioning
                        imageProxy.close();
                        return;
                    } else {
                        onFaceLocated(face); // Callback for proper positioning
                    }

                    // If validation passed, ensure we show the correct step instruction
                    runOnUiThread(() -> updateUI());

                    switch (currentStep) {
                        case HUMAN_VERIFICATION:
                            currentStep = LivenessStep.TURN_HEAD;
                            incrementCompletedSteps();
                            break;
                        case TURN_HEAD:
                            float headY = face.getHeadEulerAngleY();
                            // OPTIMIZED: Reduced from 50° to 35° for easier user experience
                            if (!headLeftDone && headY < -40f) {
                                headLeftDone = true;
                                runOnUiThread(() -> {
                                    instructionView.setText("Left turn detected! Now turn RIGHT.");
                                });
                            }
                            if (!headRightDone && headY > 40f) {
                                headRightDone = true;
                                runOnUiThread(() -> {
                                    instructionView.setText("Right turn detected! Both turns complete.");
                                });
                            }
                            if (headLeftDone && headRightDone) {
                                currentStep = LivenessStep.BLINK;
                                incrementCompletedSteps();
                            }
                            break;
                        case BLINK:
                            Float leftEye = face.getLeftEyeOpenProbability();
                            Float rightEye = face.getRightEyeOpenProbability();
                            
                            if (leftEye != null && rightEye != null) {
                                // OPTIMIZED: More sensitive blink detection (0.6 open, 0.3 closed)
                                boolean currentlyEyeOpen = (leftEye > 0.6f && rightEye > 0.6f);
                                boolean currentlyEyeClosed = (leftEye < 0.3f || rightEye < 0.3f);
                                
                                // Detect a complete blink (open -> closed -> open)
                                if (wasEyesOpen && currentlyEyeClosed) {
                                    // Eye just closed
                                    wasEyesOpen = false;
                                } else if (!wasEyesOpen && currentlyEyeOpen) {
                                    // Eye opened after being closed - complete blink detected
                                    blinkCount++;
                                    wasEyesOpen = true;
                                    
                                    runOnUiThread(() -> {
                                        if (blinkCount < 2) {
                                            instructionView.setText("Blink " + blinkCount + "/2 detected. Blink again!");
                                        } else {
                                            instructionView.setText("2 blinks completed!");
                                        }
                                    });
                                    
                                    Log.d("BlinkDetection", "Blink " + blinkCount + " detected");
                                }
                                
                                // OPTIMIZED: Reduced from 3 to 2 blinks for easier completion
                                                            if (blinkCount >= 2) {
                                currentStep = LivenessStep.ZOOM;
                                // Reset zoom detection state for clean start
                                lastFaceSize = 0f;
                                incrementCompletedSteps();
                            }
                            }
                            break;
                        case ZOOM:
                            // SIMPLIFIED ZOOM DETECTION: Direct distance comparison
                            float currentDistance = estimateFaceDistance(face, imageProxy.getWidth());
                            
                            // REAL-TIME DISTANCE DISPLAY FOR DEBUGGING
                            runOnUiThread(() -> {
                                instructionView.setText(String.format("Distance: %.0fcm | Baseline: %.0fcm | Move BACK then return", currentDistance, lastFaceSize));
                            });
                            
                            // Initialize baseline if not set
                            if (lastFaceSize == 0f) {
                                lastFaceSize = currentDistance;
                                android.util.Log.d("ZoomDetection", "🎯 Setting initial baseline: " + lastFaceSize + "cm");
                                break; // Skip first frame to establish baseline
                            }
                            
                            // ULTRA SIMPLE DETECTION: Just track distance changes
                            float distanceChange = currentDistance - lastFaceSize;
                            
                            // Debug logging for zoom detection
                            android.util.Log.d("ZoomDetection", String.format("Current: %.0fcm, Baseline: %.0fcm, Change: %.1fcm", currentDistance, lastFaceSize, distanceChange));
                            
                            // PHASE 1: Zoom OUT (move back) - very simple threshold
                            if (!zoomOutDone && distanceChange > 8.0f) { // Reduced to 8cm for easier detection
                                zoomOutDone = true;
                                android.util.Log.d("ZoomDetection", "✅ ZOOM OUT DETECTED! Change: " + distanceChange + "cm");
                                float newBaseline = currentDistance;
                                lastFaceSize = newBaseline; // Update baseline for zoom in
                                runOnUiThread(() -> {
                                    instructionView.setText(String.format("✓ Zoom OUT! (%.0fcm) Now move CLOSER to return", currentDistance));
                                });
                            }
                            
                            // PHASE 2: Zoom IN (return closer) - very simple threshold  
                            else if (zoomOutDone && !zoomInDone && distanceChange < -8.0f) { // Reduced to 8cm
                                zoomInDone = true;
                                android.util.Log.d("ZoomDetection", "✅ ZOOM IN DETECTED! Change: " + distanceChange + "cm");
                                runOnUiThread(() -> {
                                    instructionView.setText(String.format("✓ Zoom IN! (%.0fcm) STEP COMPLETE!", currentDistance));
                                });
                            }
                            
                            if (zoomOutDone && zoomInDone) {
                                currentStep = LivenessStep.SPEAK_OTP;
                                incrementCompletedSteps();
                                // Reset for next time
                                lastFaceSize = 0f;
                                // Start speech recognition immediately when entering OTP step
                                runOnUiThread(() -> startSpeechRecognition());
                            }
                            break;
                        case SPEAK_OTP:
                            // No action here, waiting for speech
                            break;
                        case CAPTURE_SELFIE:
                            // Wait for stable face before capturing
                            if (isFaceProperlyLocated) {
                                stableFrameCount++;
                            } else {
                                stableFrameCount = 0; // reset if face moves
                            }

                            if (!selfieInProgress && !selfieCancelled && stableFrameCount >= REQUIRED_STABLE_FRAMES) {
                                android.util.Log.d("CameraActivity", "🎯 Face stable for " + REQUIRED_STABLE_FRAMES + " frames – capturing selfie");
                                runOnUiThread(() -> instructionView.setText("Capturing selfie..."));
                                captureSelfieAndReturn();
                            }
                            break;
                    }

                    imageProxy.close();
                })
                .addOnFailureListener(e -> {
                    e.printStackTrace();
                    imageProxy.close();
                });
    }

    // DISTANCE ESTIMATION METHOD WITH SMOOTHING
    private float estimateFaceDistance(Face face, int imageWidth) {
        float faceWidthPixels = face.getBoundingBox().width();
        float faceWidthRatio = faceWidthPixels / (float)imageWidth;
        
        // Simple distance estimation: distance = (real_face_width / perceived_face_ratio) / scale_factor
        // Scale factor accounts for camera FOV and is empirically determined
        float scaleFactor = 0.4f; // Calibrated for typical phone cameras
        float rawDistance = (AVERAGE_FACE_WIDTH_CM / faceWidthRatio) / scaleFactor;
        
        // Clamp to reasonable range to avoid extreme values
        rawDistance = Math.max(10.0f, Math.min(200.0f, rawDistance));
        
        return rawDistance;
    }
    
    // SMOOTHED DISTANCE FOR ZOOM DETECTION
    private float getSmoothedDistance(Face face, int imageWidth) {
        float currentDistance = estimateFaceDistance(face, imageWidth);
        
        // Add to history
        distanceHistory.add(currentDistance);
        
        // Keep only recent readings
        if (distanceHistory.size() > DISTANCE_HISTORY_SIZE) {
            distanceHistory.remove(0);
        }
        
        // Return average of recent readings for stability
        if (distanceHistory.size() >= 3) { // Need at least 3 readings
            float sum = 0;
            for (float distance : distanceHistory) {
                sum += distance;
            }
            return sum / distanceHistory.size();
        } else {
            return currentDistance; // Not enough data yet
        }
    }
    
    // STEP-SPECIFIC DISTANCE VALIDATION
    private String validateFaceDistance(Face face, int imageWidth, LivenessStep currentStep) {
        float distance = estimateFaceDistance(face, imageWidth);
        
        // Determine distance limits based on step
        float minDistance, maxDistance;
        boolean isStrictStep = (currentStep == LivenessStep.HUMAN_VERIFICATION || 
                               currentStep == LivenessStep.BLINK || 
                               currentStep == LivenessStep.SPEAK_OTP);
        
        if (currentStep == LivenessStep.ZOOM) {
            // Very relaxed for movement steps - allow full range for easier completion
            minDistance = MIN_DISTANCE_CM;
            maxDistance = ZOOM_MAX_DISTANCE_CM;
        } else if (isStrictStep) {
            // Strict distance for static steps
            minDistance = STRICT_MIN_DISTANCE_CM;
            maxDistance = STRICT_MAX_DISTANCE_CM;
        } else {
            // Moderate for movement steps
            minDistance = MOVEMENT_MIN_DISTANCE_CM;
            maxDistance = MOVEMENT_MAX_DISTANCE_CM;
        }
        
        if (distance < minDistance) {
            return String.format("Too close! Move BACK to %dcm distance (currently ~%dcm)", 
                                (int)OPTIMAL_DISTANCE_CM, (int)distance);
        }
        
        if (distance > maxDistance) {
            return String.format("Too far! Move CLOSER to %dcm distance (currently ~%dcm)", 
                                (int)OPTIMAL_DISTANCE_CM, (int)distance);
        }
        
        return null; // Distance is valid
    }
    
    // COORDINATE BOUNDS VALIDATION (SIMPLIFIED)
    private String validateFaceBounds(Face face, int frameWidth, int frameHeight, LivenessStep currentStep) {
        android.graphics.Rect bounds = face.getBoundingBox();
        
        // Calculate margins as ratios
        float topMargin = bounds.top / (float)frameHeight;
        float bottomMargin = (frameHeight - bounds.bottom) / (float)frameHeight;
        float leftMargin = bounds.left / (float)frameWidth;
        float rightMargin = (frameWidth - bounds.right) / (float)frameWidth;
        
        // Get step-specific margin requirements - SEPARATE LEFT/RIGHT MARGINS
        float hairMargin, chinMargin, leftMarginRequired, rightMarginRequired;
        
        switch (currentStep) {
            case HUMAN_VERIFICATION:
                hairMargin = STEP1_HAIR_MARGIN; // 40%
                chinMargin = STEP1_CHIN_MARGIN; // 5%
                leftMarginRequired = STEP1_LEFT_MARGIN; // 20%
                rightMarginRequired = STEP1_RIGHT_MARGIN; // 20%
                break;
            case TURN_HEAD:
                hairMargin = STEP2_HAIR_MARGIN; // 5%
                chinMargin = STEP2_CHIN_MARGIN; // 2%
                leftMarginRequired = STEP2_LEFT_MARGIN; // 2%
                rightMarginRequired = STEP2_RIGHT_MARGIN; // 2%
                break;
            case BLINK:
                hairMargin = STEP3_HAIR_MARGIN; // 40%
                chinMargin = STEP3_CHIN_MARGIN; // 5%
                leftMarginRequired = STEP3_LEFT_MARGIN; // 20%
                rightMarginRequired = STEP3_RIGHT_MARGIN; // 20%
                break;
            case ZOOM:
                hairMargin = STEP4_HAIR_MARGIN; // 1%
                chinMargin = STEP4_CHIN_MARGIN; // 1%
                leftMarginRequired = STEP4_LEFT_MARGIN; // 1%
                rightMarginRequired = STEP4_RIGHT_MARGIN; // 1%
                break;
            case SPEAK_OTP:
                hairMargin = STEP5_HAIR_MARGIN; // 40%
                chinMargin = STEP5_CHIN_MARGIN; // 5%
                leftMarginRequired = STEP5_LEFT_MARGIN; // 20%
                rightMarginRequired = STEP5_RIGHT_MARGIN; // 20%
                break;
            case CAPTURE_SELFIE:
                hairMargin = 0.08f;
                chinMargin = 0.04f;
                leftMarginRequired = 0.04f;
                rightMarginRequired = 0.04f;
                break;
            default:
                // Fallback to moderate settings
                hairMargin = 0.08f;
                chinMargin = 0.04f;
                leftMarginRequired = 0.04f;
                rightMarginRequired = 0.04f;
                break;
        }
        
        // Check hair visibility (top margin) - step-specific messages
        if (topMargin < hairMargin) {
            switch (currentStep) {
                case HUMAN_VERIFICATION:
                    return "Hair/forehead cut off - move back to show complete face (Step 1)";
                case TURN_HEAD:
                    return "Keep some hair visible during head turning";
                case BLINK:
                    return "Hair cut off - adjust position for blinking (Step 3)";
                case ZOOM:
                    return "Keep face visible during zoom movement";
                case SPEAK_OTP:
                    return "Hair cut off - position face properly for speaking";
                case CAPTURE_SELFIE:
                    return "Hair cut off - position face properly for selfie";
                default:
                    return "Hair/forehead cut off - move back slightly";
            }
        }
        
        // Check chin visibility (bottom margin) - step-specific messages
        if (bottomMargin < chinMargin) {
            switch (currentStep) {
                case HUMAN_VERIFICATION:
                    return "Chin cut off - position face higher in frame (Step 1)";
                case TURN_HEAD:
                    return "Keep chin visible during head turning";
                case BLINK:
                    return "Chin cut off - adjust position for blinking (Step 3)";
                case ZOOM:
                    return "Keep face visible during zoom movement";
                case SPEAK_OTP:
                    return "Chin/mouth cut off - position face properly for speaking";
                case CAPTURE_SELFIE:
                    return "Chin cut off - position face properly for selfie";
                default:
                    return "Chin cut off - position face higher in frame";
            }
        }
        
        // Check left side margin - step-specific messages (SEPARATE LEFT/RIGHT VALIDATION)
        if (leftMargin < leftMarginRequired) {
            switch (currentStep) {
                case HUMAN_VERIFICATION:
                    return "Left side of face cut off - move right (Step 1, need " + (int)(leftMarginRequired*100) + "% left margin)";
                case TURN_HEAD:
                    return "Keep left side visible during head turning";
                case BLINK:
                    return "Left side cut off - center face for blinking (Step 3)";
                case ZOOM:
                    return "Keep face centered during zoom movement";
                case SPEAK_OTP:
                    return "Left side cut off - center face for speaking";
                case CAPTURE_SELFIE:
                    return "Left side cut off - center face for selfie";
                default:
                    return "Left side of face cut off - move right";
            }
        }
        
        // Check right side margin - step-specific messages (SEPARATE LEFT/RIGHT VALIDATION)
        if (rightMargin < rightMarginRequired) {
            switch (currentStep) {
                case HUMAN_VERIFICATION:
                    return "Right side of face cut off - move left (Step 1, need " + (int)(rightMarginRequired*100) + "% right margin)";
                case TURN_HEAD:
                    return "Keep right side visible during head turning";
                case BLINK:
                    return "Right side cut off - center face for blinking (Step 3)";
                case ZOOM:
                    return "Keep face centered during zoom movement";
                case SPEAK_OTP:
                    return "Right side cut off - center face for speaking";
                case CAPTURE_SELFIE:
                    return "Right side cut off - center face for selfie";
                default:
                    return "Right side of face cut off - move left";
            }
        }
        
        // Check centering (only for static steps - not during head movements)
        boolean shouldEnforceCentering = (currentStep == LivenessStep.HUMAN_VERIFICATION || 
                                         currentStep == LivenessStep.BLINK || 
                                         currentStep == LivenessStep.SPEAK_OTP ||
                                         currentStep == LivenessStep.CAPTURE_SELFIE);
        
        // Skip centering validation during head movements (Step 2 and 5)
        if (currentStep == LivenessStep.TURN_HEAD || currentStep == LivenessStep.SPEAK_OTP ||
            currentStep == LivenessStep.CAPTURE_SELFIE) {
            shouldEnforceCentering = false;
        }
        
        if (shouldEnforceCentering) {
            float centerX = bounds.centerX() / (float)frameWidth;
            float centerY = bounds.centerY() / (float)frameHeight;
            
            if (Math.abs(centerX - 0.5f) > FACE_CENTER_TOLERANCE) {
                return centerX > 0.5f ? "Center face - move LEFT" : "Center face - move RIGHT";
            }
            
            if (Math.abs(centerY - 0.5f) > FACE_CENTER_TOLERANCE) {
                return centerY > 0.5f ? "Center face - move UP" : "Center face - move DOWN";
            }
        }
        
        return null; // Bounds are valid
    }

    // ANTI-CHEATING SECURITY: Face count continuity validation
    private String validateFaceContinuity(List<Face> faces) {
        // Step 1: Establish session (allow only 1 face to start)
        if (!sessionActive && currentStep == LivenessStep.HUMAN_VERIFICATION) {
            if (faces.size() == 1) {
                sessionActive = true;
                consecutiveInvalidFrames = 0;
                android.util.Log.d("Security", "🔒 Authentication session started - face continuity monitoring active");
                return null; // Valid start
            } else if (faces.size() == 0) {
                return "Show your face to start authentication";
            } else {
                return "Multiple faces detected! Only one person allowed for authentication.";
            }
        }
        
        // Step 2: Enforce strict continuity once session is active
        if (sessionActive) {
            if (faces.size() == 1) {
                // Valid frame - reset invalid counter
                if (consecutiveInvalidFrames > 0) {
                    consecutiveInvalidFrames = 0;
                    android.util.Log.d("Security", "✅ Face continuity restored");
                }
                return null; // Continue normally
            } else {
                // Invalid frame detected
                consecutiveInvalidFrames++;
                
                String violationType = (faces.size() == 0) ? "FACE_DISAPPEARED" : "MULTIPLE_FACES";
                android.util.Log.w("Security", String.format("⚠️ Security violation: %s (frame %d/%d)", 
                    violationType, consecutiveInvalidFrames, MAX_INVALID_FRAMES));
                
                if (consecutiveInvalidFrames >= MAX_INVALID_FRAMES) {
                    // SECURITY BREACH - Reset authentication
                    String reason = (faces.size() == 0) ? 
                        "🚨 SECURITY ALERT: Face disappeared! Potential person swap detected. Restarting authentication..." :
                        "🚨 SECURITY ALERT: Multiple faces detected! Cheating attempt blocked. Restarting authentication...";
                    
                    android.util.Log.e("Security", "🚨 AUTHENTICATION RESET: " + reason);
                    resetAuthenticationSession(reason);
                    return reason;
                } else if (consecutiveInvalidFrames >= WARNING_FRAMES) {
                    // Show warning before rejection
                    int remainingFrames = MAX_INVALID_FRAMES - consecutiveInvalidFrames;
                    if (faces.size() == 0) {
                        return String.format("⚠️ WARNING: Keep your face visible! (%d frames left before restart)", remainingFrames);
                    } else {
                        return String.format("⚠️ WARNING: Only one person allowed! (%d frames left before restart)", remainingFrames);
                    }
                }
                
                // Early warning
                if (faces.size() == 0) {
                    return "⚠️ Keep your face visible at all times during authentication";
                } else {
                    return "⚠️ Multiple faces detected - ensure only one person is in frame";
                }
            }
        }
        
        return null; // No security issues
    }
    
    // Reset authentication session on security breach
    private void resetAuthenticationSession(String reason) {
        android.util.Log.w("Security", "⚠️ " + reason);
        runOnUiThread(() -> instructionView.setText(reason));

        // Cancel any pending selfie capture
        selfieCancelled = true;
        selfieInProgress = false;
        stableFrameCount = 0;

        // Reset all state
        sessionActive = false;
        consecutiveInvalidFrames = 0;
        currentStep = LivenessStep.HUMAN_VERIFICATION;
        completedSteps = 0;
        
        // Reset step-specific flags
        headLeftDone = false;
        headRightDone = false;
        zoomOutDone = false;
        zoomInDone = false;
        blinkCount = 0;
        wasEyesOpen = true;
        lastFaceSize = 0f;
        distanceHistory.clear();
        currentOtp = "";
        isOtpVerified = false;
        isCompletingVerification = false;
        
        // Stop any ongoing speech recognition
        try {
            if (speechService != null) {
                new Thread(() -> {
                    try {
                        speechService.shutdown();
                        android.util.Log.d("Security", "Speech service stopped during security reset");
                    } catch (Exception e) {
                        android.util.Log.e("Security", "Error stopping speech service during reset", e);
                    }
                }).start();
                speechService = null;
            }
        } catch (Exception e) {
            android.util.Log.e("Security", "Error preparing speech shutdown during reset", e);
        }
        
        // Update UI
        runOnUiThread(() -> {
            updateUI();
            instructionView.setText(reason);
        });
    }

    private String getFaceValidationError(Face face, int frameWidth, int frameHeight, LivenessStep currentStep) {
        // HYBRID APPROACH: Distance validation first, then bounds validation
        
        // Step 1: Validate face distance (real-world measurement)
        String distanceError = validateFaceDistance(face, frameWidth, currentStep);
        if (distanceError != null) {
            return distanceError;
        }
        
        // Step 2: Validate face bounds (coordinate-based completeness)
        String boundsError = validateFaceBounds(face, frameWidth, frameHeight, currentStep);
        if (boundsError != null) {
            return boundsError;
        }
        
        // Step 3: Special handling for movement steps (very relaxed)
        if (currentStep == LivenessStep.ZOOM) {
            android.graphics.Rect bounds = face.getBoundingBox();
            // Just ensure face doesn't go completely out of frame during movement
            if (bounds.left < 0 || bounds.top < 0 || 
                bounds.right > frameWidth || bounds.bottom > frameHeight) {
                return "Keep your face within the camera view during zoom movement";
            }
        }
        
        return null; // All validations passed
    }

    private void incrementCompletedSteps() {
        completedSteps++;
        runOnUiThread(() -> {
            updateUI();
            // Guidance text already updated via updateUI()
        });
    }

    private void updateUI() {
        int stepNumber = Math.min(currentStep.ordinal() + 1, TOTAL_STEPS);
        stepNumberView.setText("Step " + stepNumber + " of " + TOTAL_STEPS);

        String instruction = "";
        switch (currentStep) {
            case HUMAN_VERIFICATION:
                if (!sessionActive) {
                    instruction = "Center your face in the frame and make sure your whole face, including your hair and chin, is visible.";
                } else {
                    instruction = "Position yourself at a comfortable distance (~120cm/4ft) from the camera. Keep your face centered and fully visible.";
                }
                break;
            case TURN_HEAD:
                if (!headLeftDone && !headRightDone) {
                    instruction = "Slowly turn your head to the LEFT or RIGHT";
                } else if (!headLeftDone) {
                    instruction = "Slowly turn your head to the RIGHT";
                } else if (!headRightDone) {
                    instruction = "Now turn your head to the LEFT";
                } else {
                    instruction = "Head movement detected. Great job!";
                }
                break;
            case BLINK:
                instruction = "Look straight at the camera and blink your eyes twice (" + blinkCount + "/2 blinks detected).";
                break;
            case ZOOM:
                if (!zoomOutDone && !zoomInDone) {
                    instruction = "Move your face slightly BACK (away from the camera), then return FORWARD to your original position. Hold each movement for a moment.";
                } else if (!zoomOutDone) {
                    instruction = "Move your face slightly BACK (away from the camera) and hold.";
                } else if (!zoomInDone) {
                    instruction = "Now move FORWARD to your original position and hold.";
                } else {
                    instruction = "Zoom movement detected. Well done!";
                }
                break;
            case SPEAK_OTP:
                if (currentOtp.isEmpty()) {
                currentOtp = generateOtp();
                }
                instruction = "Read the numbers on the screen out loud, clearly and naturally: " + currentOtp;
                break;
            case CAPTURE_SELFIE:
                instruction = "Capture a selfie and hold the phone up to your face. Smile and look straight at the camera.";
                break;
        }

        progressRing.setProgress(completedSteps);
        instructionView.setText(instruction);
    }

    private void startSpeechRecognition() {
        // Using only Vosk for speech recognition - more reliable across devices
        int permissionState = checkCallingOrSelfPermission(Manifest.permission.RECORD_AUDIO);
        Log.d("CameraActivity", "RECORD_AUDIO permission state before Vosk: " + permissionState);
        if (permissionState == PackageManager.PERMISSION_DENIED) {
            instructionView.setText("Microphone permission required for speech recognition.");
            requestRecordAudioPermission();
            pendingSpeechStart = true;
            return;
        }

        Log.d("CameraActivity", "Starting Vosk speech recognition...");
        startOtpRecognition();
    }

    // Removed initSpeechRecognizer() - using only Vosk for better device compatibility

    private String generateOtp() {
        Random random = new Random();
        int otp = 1000 + random.nextInt(9000);
        return String.valueOf(otp);
    }

    private void requestRecordAudioPermission() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            String requiredPermission = Manifest.permission.RECORD_AUDIO;
            if (checkCallingOrSelfPermission(requiredPermission) == PackageManager.PERMISSION_DENIED) {
                requestPermissions(new String[]{requiredPermission}, 101);
            }
        }
    }

    private void startOtpRecognition() {
        // Reset verification flag for fresh start
        isOtpVerified = false;
        
        StorageService.unpack(getApplicationContext(), "model-small", "model",
            (model) -> {
                this.model = model;
                Log.d("Vosk", "Model loaded successfully");
                startListening();
            },
            (exception) -> {
                Log.e("Vosk", "Model loading failed", exception);
            });
    }

    private void startListening() {
        try {
            String digitsGrammar = "[\"zero one two three four five six seven eight nine\"]";
            Recognizer recognizer = new Recognizer(model, 16000.0f, digitsGrammar);
            speechService = new SpeechService(recognizer, 16000.0f);
            Log.d("Vosk", "Started listening for OTP");
            // ===== MIC STATUS LOG =====
            Log.i("MicStatus", "MIC_ON");
            speechService.startListening(new org.vosk.android.RecognitionListener() {
                @Override
                public void onPartialResult(String hypothesis) {
                    Log.d("Vosk", "Partial: " + hypothesis);
                }

                @Override
                public void onResult(String hypothesis) {
                    try {
                    Log.d("Vosk", "Result: " + hypothesis);
                        
                        // Skip if already completing or finished
                        if (isOtpVerified || isCompletingVerification || isFinishing()) {
                            Log.d("Vosk", "Skipping result - already verified/completing/finishing");
                            return;
                        }
                        
                        String spokenOtp = extractOtp(hypothesis);
                        Log.d("Vosk", "Extracted OTP: " + spokenOtp);
                        Log.d("Vosk", "Expected OTP: " + currentOtp);
                        
                        if (spokenOtp != null && spokenOtp.equals(currentOtp)) {
                            isOtpVerified = true; // Prevent dual completion
                            android.util.Log.d("CameraActivity", "Vosk: OTP verified successfully!");
                            
                            completeOtpVerification(spokenOtp);
                        } else if (spokenOtp != null) {
                            // Wrong OTP spoken
                        runOnUiThread(() -> {
                                if (!isFinishing() && !isDestroyed()) {
                                    instructionView.setText("Incorrect OTP. Expected: " + currentOtp + ", You said: " + spokenOtp + ". Please try again.");
                                }
                            });
                            // Continue listening for correct OTP
                        }
                    } catch (Exception e) {
                        Log.e("Vosk", "Error in onResult", e);
                    }
                }

                @Override
                public void onFinalResult(String hypothesis) {
                    Log.d("Vosk", "FinalResult: " + hypothesis);
                }

                @Override
                public void onError(Exception e) {
                    Log.e("Vosk", "Error: ", e);
                }

                @Override
                public void onTimeout() {
                    Log.d("Vosk", "Timeout");
                }
            });
        } catch (Exception e) {
            Log.e("Vosk", "Exception in startListening", e);
        }
    }

    // ENHANCED OTP COMPLETION WITH COUNTDOWN
    private void completeOtpVerification(String verifiedOtp) {
        android.util.Log.d("CameraActivity", "🎉 ENHANCED OTP completion with: " + verifiedOtp);
        
        // Prevent multiple calls
        if (isCompletingVerification || isFinishing() || isDestroyed()) {
            android.util.Log.w("CameraActivity", "Already completing or activity finishing/destroyed, skipping completion");
            return;
        }
        
        isCompletingVerification = true; // Lock to prevent multiple calls
        
        // Stop Vosk speech recognition with crash protection
        android.util.Log.d("CameraActivity", "Attempting to stop Vosk speech service...");
        stopVoskService();

        // Keep completedSteps at 5 (don't jump to TOTAL_STEPS yet!)
        completedSteps = 5; // Stay at Step 5 completion (83.33%)

        // Move to selfie capture step
        currentStep = LivenessStep.CAPTURE_SELFIE;
        runOnUiThread(() -> {
            updateUI(); // This will show Step 6 with 5/6 progress
            instructionView.setText("Perfect! Get ready for selfie capture...");
        });
        
        // Begin stability monitoring – selfie will be taken after REQUIRED_STABLE_FRAMES
        stableFrameCount = 0;      // reset stability counter
        selfieCancelled = false;   // allow capture
    }
    
    private void startSelfieCountdown() {
        android.util.Log.d("CameraActivity", "🕐 Starting 5-second countdown for selfie capture");
        
        // Array of countdown messages
        final String[] countdownMessages = {
            "Get ready... 5",
            "Get ready... 4", 
            "Get ready... 3",
            "Get ready... 2",
            "Get ready... 1"
        };
        
        // Start countdown timer (1 second intervals)
        for (int i = 0; i < countdownMessages.length; i++) {
            final int index = i;
            new android.os.Handler(android.os.Looper.getMainLooper()).postDelayed(() -> {
                if (!isFinishing() && !isDestroyed()) {
                    runOnUiThread(() -> instructionView.setText(countdownMessages[index]));
                    android.util.Log.d("CameraActivity", "Countdown: " + countdownMessages[index]);
                }
            }, i * 1000); // 0ms, 1000ms, 2000ms, 3000ms, 4000ms
        }
        
        // After countdown (5 seconds), capture selfie
        new android.os.Handler(android.os.Looper.getMainLooper()).postDelayed(() -> {
            if (!isFinishing() && !isDestroyed()) {
                android.util.Log.d("CameraActivity", "📸 Countdown complete - capturing selfie now!");
                runOnUiThread(() -> instructionView.setText("Capturing selfie..."));
                captureSelfieAndReturn();
            }
        }, 5000); // 5 seconds total
    }

    private String extractOtp(String hypothesis) {
        try {
            Log.d("Vosk", "Extracting OTP from: " + hypothesis);
            JSONObject json = new JSONObject(hypothesis);
            String text = json.optString("text");
            Log.d("Vosk", "Recognized text: " + text);

            // Map words to digits
            String[] words = text.trim().split("\\s+");
            StringBuilder digits = new StringBuilder();
            for (String word : words) {
                switch (word) {
                    case "zero": digits.append("0"); break;
                    case "one": digits.append("1"); break;
                    case "two": digits.append("2"); break;
                    case "three": digits.append("3"); break;
                    case "four": digits.append("4"); break;
                    case "five": digits.append("5"); break;
                    case "six": digits.append("6"); break;
                    case "seven": digits.append("7"); break;
                    case "eight": digits.append("8"); break;
                    case "nine": digits.append("9"); break;
                }
            }
            Log.d("Vosk", "Digits extracted: " + digits.toString());
            if (digits.length() == 4) {
                return digits.toString();
            }
        } catch (Exception e) {
            Log.e("Vosk", "Exception in extractOtp", e);
        }
        return null;
    }

    @Override
    protected void onDestroy() {
        super.onDestroy();
        
        // Cleanup Vosk speech recognition resources with crash protection
        try {
            if (speechService != null) {
                android.util.Log.d("CameraActivity", "Cleaning up Vosk in onDestroy...");
                // Background cleanup to prevent crashes
                new Thread(() -> {
                    try {
                        speechService.shutdown();
                        android.util.Log.d("CameraActivity", "Vosk cleaned up successfully in background");
                    } catch (Exception e) {
                        android.util.Log.e("CameraActivity", "Background Vosk cleanup error (ignored)", e);
                    }
                }).start();
                speechService = null;
            }
        } catch (Exception e) {
            android.util.Log.e("CameraActivity", "Error preparing Vosk cleanup in onDestroy", e);
        }
        
        // Cleanup camera resources
        try {
        if (faceDetector != null) {
            faceDetector.close();
                faceDetector = null;
        }
        if (cameraExecutor != null) {
            cameraExecutor.shutdown();
                cameraExecutor = null;
        }
        } catch (Exception e) {
            android.util.Log.e("CameraActivity", "Error cleaning up camera resources", e);
        }
        // Reset all flags for next use
        headLeftDone = false;
        headRightDone = false;
        zoomOutDone = false;
        zoomInDone = false;
        blinkCount = 0;
        wasEyesOpen = true;
        completedSteps = 0;
        isOtpVerified = false;
        isCompletingVerification = false;
        
        // Reset security state
        sessionActive = false;
        consecutiveInvalidFrames = 0;
    }
    
    @Override
    protected void onPause() {
        super.onPause();
        android.util.Log.d("CameraActivity", "Activity paused");
        
        // If we're completing verification when paused, ensure we finish properly
        if (isCompletingVerification) {
            android.util.Log.w("CameraActivity", "Activity paused during verification completion - ensuring finish");
            new android.os.Handler(android.os.Looper.getMainLooper()).postDelayed(() -> {
                if (!isFinishing() && !isDestroyed()) {
                    android.util.Log.w("CameraActivity", "Force finishing activity after pause");
                    finish();
                }
            }, 500);
        }
    }
    
    @Override
    protected void onResume() {
        super.onResume();
        android.util.Log.d("CameraActivity", "Activity resumed");
    }
    
    @Override
    public void onBackPressed() {
        // Handle back button press properly
        android.util.Log.d("CameraActivity", "Back button pressed - cancelling");
        Intent resultIntent = new Intent();
        resultIntent.putExtra("success", false);
        resultIntent.putExtra("cancelled", true);
        setResult(Activity.RESULT_CANCELED, resultIntent);
        super.onBackPressed();
    }

    // COMPREHENSIVE FACE ANALYSIS (Similar to reference code)
    private void performFaceAnalysis(Face face, int imageWidth, int imageHeight) {
        // Call the analysis callback
        onFaceAnalysis(face, imageWidth, imageHeight);

        // Eye status analysis
        Float leftEyeProb = face.getLeftEyeOpenProbability();
        Float rightEyeProb = face.getRightEyeOpenProbability();
        
        if (leftEyeProb != null && rightEyeProb != null) {
            boolean leftEyeOpen = leftEyeProb > 0.6f;
            boolean rightEyeOpen = rightEyeProb > 0.6f;
            
            // Check if eye status changed
            if (leftEyeOpen != lastLeftEyeOpen || rightEyeOpen != lastRightEyeOpen) {
                onEyeStatusChanged(leftEyeOpen, rightEyeOpen);
                lastLeftEyeOpen = leftEyeOpen;
                lastRightEyeOpen = rightEyeOpen;
            }
        }

        // Smile detection analysis
        Float smileProb = face.getSmilingProbability();
        if (smileProb != null) {
            float smileProbability = smileProb;
            if (Math.abs(smileProbability - lastSmileProbability) > 0.1f) {
                onSmileDetected(smileProbability);
                lastSmileProbability = smileProbability;
            }
        }
    }

    // FACE DETECTION CALLBACK IMPLEMENTATIONS
    @Override
    public void onFaceLocated(Face face) {
        if (!isFaceProperlyLocated) {
            isFaceProperlyLocated = true;
            Log.d("FaceDetection", "Face properly located and positioned");
            // You can add visual feedback here (e.g., green border)
        }
    }

    @Override
    public void onFaceNotLocated() {
        if (isFaceProperlyLocated) {
            isFaceProperlyLocated = false;
            Log.d("FaceDetection", "Face not properly located");
            // You can add visual feedback here (e.g., red border)
        }
    }

    @Override
    public void onFaceAnalysis(Face face, int imageWidth, int imageHeight) {
        // Real-time face analysis for each frame
        // You can add custom logic here for continuous monitoring
        Log.d("FaceAnalysis", String.format("Face analysis - Size: %.2f, Distance: %.0fcm", 
            face.getBoundingBox().width() / (float)imageWidth,
            estimateFaceDistance(face, imageWidth)));
    }

    @Override
    public void onEyeStatusChanged(boolean leftEyeOpen, boolean rightEyeOpen) {
        Log.d("EyeTracking", String.format("Eye status - Left: %s, Right: %s", 
            leftEyeOpen ? "Open" : "Closed", rightEyeOpen ? "Open" : "Closed"));
        
        // You can add UI indicators for eye status here
        // For example, update eye status indicators in your layout
    }

    @Override
    public void onSmileDetected(float smileProbability) {
        Log.d("SmileDetection", String.format("Smile probability: %.2f", smileProbability));
        
        // You can add smile feedback here
        if (smileProbability > 0.8f) {
            Log.d("SmileDetection", "Big smile detected!");
        } else if (smileProbability > 0.6f) {
            Log.d("SmileDetection", "Smile detected!");
        }
    }

    /**
     * Safely stops and shuts down the Vosk SpeechService if it is running.
     */
    private void stopVoskService() {
        try {
            if (speechService != null) {
                android.util.Log.d("CameraActivity", "Stopping Vosk service…");
                try {
                    speechService.stop(); // Graceful stop
                } catch (Exception ignored) {
                }
                try {
                    speechService.shutdown(); // Cleanup resources
                } catch (Exception ignored) {
                }
                speechService = null;
                // ===== MIC STATUS LOG =====
                Log.i("MicStatus", "MIC_OFF");
            }
        } catch (Exception e) {
            android.util.Log.e("CameraActivity", "stopVoskService error", e);
        }
    }

    private void captureSelfieAndReturn() {
        selfieInProgress = true;    // prevent duplicate triggers
        selfieCancelled = false;    // fresh attempt
        if (imageCapture == null) {
            android.util.Log.e("CameraActivity", "ImageCapture is null, cannot capture selfie");
            finish();
            return;
        }
        
        android.util.Log.d("CameraActivity", "📸 Starting high-quality selfie capture for API upload");
        
        // Create high-quality image file
        java.io.File photoFile = new java.io.File(getCacheDir(), "selfie_" + System.currentTimeMillis() + ".jpg");
        
        // Configure high-quality capture options
        ImageCapture.OutputFileOptions options = new ImageCapture.OutputFileOptions.Builder(photoFile)
            .build();
            
        android.util.Log.d("CameraActivity", "📸 Capturing to file: " + photoFile.getAbsolutePath());
        
        imageCapture.takePicture(options, ContextCompat.getMainExecutor(this), new ImageCapture.OnImageSavedCallback() {
            @Override
            public void onImageSaved(@NonNull ImageCapture.OutputFileResults outputFileResults) {
                android.util.Log.d("CameraActivity", "📸 Image saved successfully");
                
                if (selfieCancelled) {
                    android.util.Log.w("CameraActivity", "Selfie capture ignored – session was reset");
                    return; // Do nothing
                }

                if (photoFile.exists() && photoFile.length() > 0) {
                    android.util.Log.d("CameraActivity", "📸 File verified - Size: " + photoFile.length() + " bytes");
                    
                    android.net.Uri uri = androidx.core.content.FileProvider.getUriForFile(
                        CameraActivity.this, 
                        getPackageName() + ".provider", 
                        photoFile
                    );
                    
                    android.util.Log.d("CameraActivity", "📸 FileProvider URI created: " + uri.toString());
                    
                    // NOW complete the progress bar and show completion
                    runOnUiThread(() -> {
                        completedSteps = TOTAL_STEPS; // Set to 6/6 (100%)
                        updateUI(); // Update progress ring to 100%
                        instructionView.setText("✅ Verification Complete!");
                        android.util.Log.d("CameraActivity", "✅ Progress completed to 100% - showing completion");
                    });
                    
                    // Brief pause to let user see 100% completion
                    new android.os.Handler(android.os.Looper.getMainLooper()).postDelayed(() -> {
                        if (!isFinishing() && !isDestroyed()) {
                            android.util.Log.d("CameraActivity", "🎯 Returning to React Native with success");
                            Intent resultIntent = new Intent();
                            resultIntent.putExtra("success", true);
                            resultIntent.putExtra("selfieUri", uri.toString());
                            setResult(Activity.RESULT_OK, resultIntent);
                            finish();
                        }
                    }, 800);
                    selfieInProgress = false;
                } else {
                    android.util.Log.e("CameraActivity", "📸 Captured file is empty or doesn't exist");
                    Intent resultIntent = new Intent();
                    resultIntent.putExtra("success", false);
                    resultIntent.putExtra("error", "Failed to capture image");
                    setResult(Activity.RESULT_CANCELED, resultIntent);
                    finish();
                }
            }

            @Override
            public void onError(@NonNull ImageCaptureException exception) {
                android.util.Log.e("CameraActivity", "📸 Image capture failed: " + exception.getMessage(), exception);
                Intent resultIntent = new Intent();
                resultIntent.putExtra("success", false);
                resultIntent.putExtra("error", "Image capture failed: " + exception.getMessage());
                setResult(Activity.RESULT_CANCELED, resultIntent);
                finish();
            }
        });
    }
}
