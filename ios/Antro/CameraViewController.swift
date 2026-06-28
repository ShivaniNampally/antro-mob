//
//  CameraViewController.swift
//  Antro
//
//  Created by AI Assistant on iOS Camera Implementation
//

import UIKit
import AVFoundation
import Vision
import Speech

// Protocol for communication with parent
public protocol CameraViewControllerDelegate: AnyObject {
    func cameraDidComplete(with result: [String: Any])
}

class CameraViewController: UIViewController {
    
    // MARK: - Delegate
    weak var delegate: CameraViewControllerDelegate?
    
    // MARK: - UI Elements
    @IBOutlet weak var previewView: UIView!
    @IBOutlet weak var titleLabel: UILabel!
    @IBOutlet weak var stepLabel: UILabel!
    @IBOutlet weak var instructionLabel: UILabel!
    @IBOutlet weak var progressBar: UIProgressView!
    
    private var faceBoxOverlay: FaceBoxOverlay!
    private var circleMaskOverlay: CircleMaskOverlay!
    
    // MARK: - Camera and Vision
    private var captureSession: AVCaptureSession!
    private var previewLayer: AVCaptureVideoPreviewLayer!
    private var videoDataOutput: AVCaptureVideoDataOutput!
    private var photoOutput: AVCapturePhotoOutput!
    
    // MARK: - Face Detection
    private var faceDetectionRequest: VNDetectFaceRectanglesRequest!
    private var faceLandmarksRequest: VNDetectFaceLandmarksRequest!
    private var sequenceHandler = VNSequenceRequestHandler()
    
    // MARK: - Speech Recognition
    private var speechRecognizer: SFSpeechRecognizer?
    private var audioEngine: AVAudioEngine?
    private var recognitionRequest: SFSpeechAudioBufferRecognitionRequest?
    private var recognitionTask: SFSpeechRecognitionTask?
    
    // MARK: - Liveness Detection State
    enum LivenessStep: Int, CaseIterable {
        case humanVerification = 1
        case turnHead = 2
        case blink = 3
        case zoom = 4
        case speakOTP = 5
        case captureSelfie = 6
    }
    
    private var currentStep: LivenessStep = .humanVerification
    private static let totalSteps = 6
    private var completedSteps = 0
    
    // MARK: - Step State Variables
    private var headLeftDone = false
    private var headRightDone = false
    private var zoomOutDone = false
    private var zoomInDone = false
    private var lastFaceSize: CGFloat = 0
    private var distanceHistory: [CGFloat] = []
    private static let distanceHistorySize = 5
    private var lastHeadY: CGFloat = 0
    
    // Blink detection
    private var blinkCount = 0
    private var wasEyesOpen = true
    
    // OTP Recognition
    private var currentOtp = ""
    private var isOtpVerified = false
    private var isCompletingVerification = false
    
    // Security state
    private var sessionActive = false
    private var consecutiveInvalidFrames = 0
    private static let maxInvalidFrames = 8
    private static let warningFrames = 4
    
    // Selfie capture control
    private var selfieCancelled = false
    private var selfieInProgress = false
    private var stableFrameCount = 0
    private static let requiredStableFrames = 30
    
    // MARK: - Face Validation Constants
    // Distance validation (in cm)
    private static let optimalDistanceCm: CGFloat = 120.0
    private static let minDistanceCm: CGFloat = 80.0
    private static let maxDistanceCm: CGFloat = 200.0
    private static let averageFaceWidthCm: CGFloat = 15.0
    
    // Step-specific distance ranges
    private static let strictMinDistanceCm: CGFloat = 100.0
    private static let strictMaxDistanceCm: CGFloat = 140.0
    private static let movementMinDistanceCm: CGFloat = 70.0
    private static let movementMaxDistanceCm: CGFloat = 200.0
    private static let zoomMaxDistanceCm: CGFloat = 200.0
    
    // Face center tolerance
    private static let faceCenterTolerance: CGFloat = 0.25
    
    // Step-specific margin settings
    private static let stepMargins: [LivenessStep: (hair: CGFloat, chin: CGFloat, left: CGFloat, right: CGFloat)] = [
        .humanVerification: (0.05, 0.05, 0.05, 0.05),
        .turnHead: (0.05, 0.05, 0.05, 0.05),
        .blink: (0.05, 0.05, 0.05, 0.05),
        .zoom: (0.05, 0.05, 0.05, 0.05),
        .speakOTP: (0.05, 0.05, 0.05, 0.05),
        .captureSelfie: (0.05, 0.05, 0.05, 0.05)
    ]
    
    // MARK: - Lifecycle
    override func viewDidLoad() {
        super.viewDidLoad()
        setupUI()
        setupCamera()
        setupFaceDetection()
        setupSpeechRecognition()
        updateUI()
    }
    
    override func viewDidAppear(_ animated: Bool) {
        super.viewDidAppear(animated)
        startCameraSession()
    }
    
    override func viewDidDisappear(_ animated: Bool) {
        super.viewDidDisappear(animated)
        stopCameraSession()
    }
    
    deinit {
        cleanupResources()
    }
}

// MARK: - Setup Methods
extension CameraViewController {
    
    private func setupUI() {
        view.backgroundColor = UIColor(red: 0.835, green: 0.882, blue: 1.0, alpha: 1.0) // #D5E1FF
        
        // Configure labels
        titleLabel.text = "Verify Your Identity"
        titleLabel.font = UIFont.boldSystemFont(ofSize: 30)
        titleLabel.textColor = UIColor(red: 0.2, green: 0.2, blue: 0.2, alpha: 1.0)
        
        stepLabel.font = UIFont.systemFont(ofSize: 18, weight: .semibold)
        stepLabel.textColor = UIColor(red: 0.4, green: 0.4, blue: 0.4, alpha: 1.0)
        
        instructionLabel.font = UIFont.systemFont(ofSize: 16)
        instructionLabel.textColor = UIColor(red: 0.3, green: 0.3, blue: 0.3, alpha: 1.0)
        instructionLabel.numberOfLines = 0
        instructionLabel.textAlignment = .center
        
        // Setup progress bar
        progressBar.progressViewStyle = .default
        progressBar.progress = 0.0
        
        // Create overlays
        faceBoxOverlay = FaceBoxOverlay()
        faceBoxOverlay.translatesAutoresizingMaskIntoConstraints = false
        previewView.addSubview(faceBoxOverlay)
        
        circleMaskOverlay = CircleMaskOverlay()
        circleMaskOverlay.translatesAutoresizingMaskIntoConstraints = false
        previewView.addSubview(circleMaskOverlay)
        
        // Setup overlay constraints
        NSLayoutConstraint.activate([
            faceBoxOverlay.leadingAnchor.constraint(equalTo: previewView.leadingAnchor),
            faceBoxOverlay.trailingAnchor.constraint(equalTo: previewView.trailingAnchor),
            faceBoxOverlay.topAnchor.constraint(equalTo: previewView.topAnchor),
            faceBoxOverlay.bottomAnchor.constraint(equalTo: previewView.bottomAnchor),
            
            circleMaskOverlay.leadingAnchor.constraint(equalTo: previewView.leadingAnchor),
            circleMaskOverlay.trailingAnchor.constraint(equalTo: previewView.trailingAnchor),
            circleMaskOverlay.topAnchor.constraint(equalTo: previewView.topAnchor),
            circleMaskOverlay.bottomAnchor.constraint(equalTo: previewView.bottomAnchor)
        ])
    }
    
    private func setupCamera() {
        captureSession = AVCaptureSession()
        captureSession.sessionPreset = .high
        
        guard let frontCamera = AVCaptureDevice.default(.builtInWideAngleCamera, for: .video, position: .front) else {
            showError("Front camera not available")
            return
        }
        
        do {
            let input = try AVCaptureDeviceInput(device: frontCamera)
            if captureSession.canAddInput(input) {
                captureSession.addInput(input)
            }
        } catch {
            showError("Camera input error: \(error.localizedDescription)")
            return
        }
        
        // Setup video data output
        videoDataOutput = AVCaptureVideoDataOutput()
        videoDataOutput.setSampleBufferDelegate(self, queue: DispatchQueue(label: "VideoDataOutputQueue"))
        if captureSession.canAddOutput(videoDataOutput) {
            captureSession.addOutput(videoDataOutput)
        }
        
        // Setup photo output
        photoOutput = AVCapturePhotoOutput()
        photoOutput.maxPhotoQualityPrioritization = .quality
        if captureSession.canAddOutput(photoOutput) {
            captureSession.addOutput(photoOutput)
        }
        
        // Setup preview layer
        previewLayer = AVCaptureVideoPreviewLayer(session: captureSession)
        previewLayer.videoGravity = .resizeAspectFill
        previewLayer.frame = previewView.bounds
        previewView.layer.insertSublayer(previewLayer, at: 0)
    }
    
    private func setupFaceDetection() {
        faceDetectionRequest = VNDetectFaceRectanglesRequest { [weak self] request, error in
            guard let self = self else { return }
            
            if let error = error {
                print("Face detection error: \(error)")
                return
            }
            
            DispatchQueue.main.async {
                self.processFaceDetectionResults(request.results as? [VNFaceObservation] ?? [])
            }
        }
        
        faceLandmarksRequest = VNDetectFaceLandmarksRequest()
        
        // Use appropriate revision based on iOS version
        if #available(iOS 15.0, *) {
            faceDetectionRequest.revision = VNDetectFaceRectanglesRequestRevision3
            faceLandmarksRequest.revision = VNDetectFaceLandmarksRequestRevision3
        } else if #available(iOS 14.0, *) {
            faceDetectionRequest.revision = VNDetectFaceRectanglesRequestRevision2
            faceLandmarksRequest.revision = VNDetectFaceLandmarksRequestRevision2
        }
        // For iOS 13 and below, use default revision (no assignment needed)
    }
    
    private func setupSpeechRecognition() {
        speechRecognizer = SFSpeechRecognizer(locale: Locale(identifier: "en-US"))
        audioEngine = AVAudioEngine()
    }
}

// MARK: - Camera Session Management
extension CameraViewController {
    
    private func startCameraSession() {
        DispatchQueue.global(qos: .userInitiated).async { [weak self] in
            self?.captureSession.startRunning()
        }
    }
    
    private func stopCameraSession() {
        DispatchQueue.global(qos: .userInitiated).async { [weak self] in
            self?.captureSession.stopRunning()
        }
    }
    
    private func cleanupResources() {
        stopCameraSession()
        audioEngine?.stop()
        recognitionTask?.cancel()
        recognitionTask = nil
        recognitionRequest = nil
    }
}

// MARK: - Face Detection Processing
extension CameraViewController {
    
    private func processFaceDetectionResults(_ faces: [VNFaceObservation]) {
        // Security check: Face count continuity validation
        if let securityError = validateFaceContinuity(faces) {
            instructionLabel.text = securityError
            faceBoxOverlay.setFaceRect(nil)
            return
        }
        
        guard let face = faces.first else {
            if currentStep == .humanVerification {
                instructionLabel.text = "Step 1 failed. Please show your face."
            }
            faceBoxOverlay.setFaceRect(nil)
            return
        }
        
        // Update face box overlay
        updateFaceBoxOverlay(with: face)
        
        // Check if face is within circular mask bounds
        if !isFaceWithinCircleMask(face) {
            resetAuthenticationSession(reason: "Face moved outside the circle – restart from Step 1.")
            return
        }
        
        // Validate face positioning and size
        if let validationError = getFaceValidationError(face, currentStep: currentStep) {
            instructionLabel.text = validationError
            onFaceNotLocated()
            return
        } else {
            onFaceLocated(face: face)
        }
        
        // Process step-specific logic
        processStepLogic(with: face)
        updateUI()
    }
    
    private func updateFaceBoxOverlay(with face: VNFaceObservation) {
        let boundingBox = face.boundingBox
        let convertedRect = previewLayer.layerRectConverted(fromMetadataOutputRect: boundingBox)
        faceBoxOverlay.setFaceRect(convertedRect)
    }
    
    private func isFaceWithinCircleMask(_ face: VNFaceObservation) -> Bool {
        let boundingBox = face.boundingBox
        let convertedRect = previewLayer.layerRectConverted(fromMetadataOutputRect: boundingBox)
        
        let viewWidth = previewView.bounds.width
        let viewHeight = previewView.bounds.height
        
        // Circle mask margin (20dp from 360dp = ~0.0556)
        let margin = viewWidth * 0.0556
        
        return convertedRect.minX >= margin &&
               convertedRect.minY >= margin &&
               convertedRect.maxX <= (viewWidth - margin) &&
               convertedRect.maxY <= (viewHeight - margin)
    }
}

// MARK: - Step Logic Processing
extension CameraViewController {
    
    private func processStepLogic(with face: VNFaceObservation) {
        switch currentStep {
        case .humanVerification:
            // Step 1: Human verification - just validate face presence
            currentStep = .turnHead
            incrementCompletedSteps()
            
        case .turnHead:
            // Step 2: Turn head left and right
            processHeadTurnLogic(with: face)
            
        case .blink:
            // Step 3: Blink detection
            processBlinkLogic(with: face)
            
        case .zoom:
            // Step 4: Zoom in and out
            processZoomLogic(with: face)
            
        case .speakOTP:
            // Step 5: Speak OTP
            processSpeechLogic()
            
        case .captureSelfie:
            // Step 6: Capture selfie with stability
            processSelfieCapture(with: face)
        }
    }
    
    private func processHeadTurnLogic(with face: VNFaceObservation) {
        let yaw = face.yaw?.doubleValue ?? 0.0
        
        // Detect left turn (positive yaw)
        if yaw > 0.15 && !headLeftDone {
            headLeftDone = true
            instructionLabel.text = "Good! Now turn your head RIGHT"
        }
        
        // Detect right turn (negative yaw)
        if yaw < -0.15 && !headRightDone {
            headRightDone = true
            instructionLabel.text = "Perfect! Head movement complete"
        }
        
        // Both turns completed
        if headLeftDone && headRightDone {
            currentStep = .blink
            incrementCompletedSteps()
        }
    }
    
    private func processBlinkLogic(with face: VNFaceObservation) {
        guard let landmarks = face.landmarks else { return }
        
        let leftEyeOpen = isEyeOpen(landmarks.leftEye)
        let rightEyeOpen = isEyeOpen(landmarks.rightEye)
        let bothEyesOpen = leftEyeOpen && rightEyeOpen
        
        // Detect blink (eyes closed after being open)
        if wasEyesOpen && !bothEyesOpen {
            blinkCount += 1
            instructionLabel.text = "Blink detected! (\(blinkCount)/2)"
        }
        
        wasEyesOpen = bothEyesOpen
        
        if blinkCount >= 2 {
            currentStep = .zoom
            lastFaceSize = 0 // Reset for zoom detection
            incrementCompletedSteps()
        }
    }
    
    private func processZoomLogic(with face: VNFaceObservation) {
        let currentDistance = estimateFaceDistance(face)
        
        instructionLabel.text = String(format: "Distance: %.0fcm | Baseline: %.0fcm | Move BACK then return", 
                                      currentDistance, lastFaceSize)
        
        // Initialize baseline
        if lastFaceSize == 0 {
            lastFaceSize = currentDistance
            return
        }
        
        let distanceChange = currentDistance - lastFaceSize
        
        // Phase 1: Zoom OUT (move back)
        if !zoomOutDone && distanceChange > 20 {
            zoomOutDone = true
            instructionLabel.text = "Great! Now move FORWARD to return to position"
        }
        
        // Phase 2: Zoom IN (return to position)
        if zoomOutDone && !zoomInDone && abs(distanceChange) < 10 {
            zoomInDone = true
            instructionLabel.text = "Perfect! Zoom movement complete"
        }
        
        if zoomOutDone && zoomInDone {
            currentStep = .speakOTP
            incrementCompletedSteps()
            startSpeechRecognition()
        }
    }
    
    private func processSpeechLogic() {
        if !isOtpVerified {
            // Speech recognition is handled in delegate methods
            instructionLabel.text = "Please say the OTP: \(currentOtp)"
        }
    }
    
    private func processSelfieCapture(with face: VNFaceObservation) {
        if selfieInProgress || selfieCancelled { return }
        
        // Check face stability
        stableFrameCount += 1
        
        if stableFrameCount >= Self.requiredStableFrames {
            captureSelfiePicture()
        }
    }
}

// MARK: - Validation Methods
extension CameraViewController {
    
    private func validateFaceContinuity(_ faces: [VNFaceObservation]) -> String? {
        // Step 1: Establish session
        if !sessionActive && currentStep == .humanVerification {
            if faces.count == 1 {
                sessionActive = true
                consecutiveInvalidFrames = 0
                print("🔒 Authentication session started")
                return nil
            } else if faces.isEmpty {
                return "Show your face to start authentication"
            } else {
                return "Multiple faces detected! Only one person allowed for authentication."
            }
        }
        
        // Step 2: Enforce continuity
        if sessionActive {
            if faces.count == 1 {
                if consecutiveInvalidFrames > 0 {
                    consecutiveInvalidFrames = 0
                    print("✅ Face continuity restored")
                }
                return nil
            } else {
                consecutiveInvalidFrames += 1
                
                let violationType = faces.isEmpty ? "FACE_DISAPPEARED" : "MULTIPLE_FACES"
                print("⚠️ Security violation: \(violationType) (frame \(consecutiveInvalidFrames)/\(Self.maxInvalidFrames))")
                
                if consecutiveInvalidFrames >= Self.maxInvalidFrames {
                    let reason = faces.isEmpty ?
                        "🚨 SECURITY ALERT: Face disappeared! Potential person swap detected. Restarting authentication..." :
                        "🚨 SECURITY ALERT: Multiple faces detected! Cheating attempt blocked. Restarting authentication..."
                    
                    print("🚨 AUTHENTICATION RESET: \(reason)")
                    resetAuthenticationSession(reason: reason)
                    return reason
                } else {
                    let remainingFrames = Self.maxInvalidFrames - consecutiveInvalidFrames
                    return faces.isEmpty ?
                        "⚠️ WARNING: Keep your face visible! (\(remainingFrames) frames left before restart)" :
                        "⚠️ WARNING: Only one person allowed! (\(remainingFrames) frames left before restart)"
                }
            }
        }
        
        return nil
    }
    
    private func getFaceValidationError(_ face: VNFaceObservation, currentStep: LivenessStep) -> String? {
        // Distance validation
        if let distanceError = validateFaceDistance(face, currentStep: currentStep) {
            return distanceError
        }
        
        // Bounds validation
        if let boundsError = validateFaceBounds(face, currentStep: currentStep) {
            return boundsError
        }
        
        return nil
    }
    
    private func validateFaceDistance(_ face: VNFaceObservation, currentStep: LivenessStep) -> String? {
        let distance = estimateFaceDistance(face)
        
        let (minDistance, maxDistance): (CGFloat, CGFloat)
        let isStrictStep = [.humanVerification, .blink, .speakOTP].contains(currentStep)
        
        switch currentStep {
        case .zoom:
            minDistance = Self.minDistanceCm
            maxDistance = Self.zoomMaxDistanceCm
        case _ where isStrictStep:
            minDistance = Self.strictMinDistanceCm
            maxDistance = Self.strictMaxDistanceCm
        default:
            minDistance = Self.movementMinDistanceCm
            maxDistance = Self.movementMaxDistanceCm
        }
        
        if distance < minDistance {
            return String(format: "Too close! Move BACK to %.0fcm distance (currently ~%.0fcm)", 
                         Self.optimalDistanceCm, distance)
        }
        
        if distance > maxDistance {
            return String(format: "Too far! Move CLOSER to %.0fcm distance (currently ~%.0fcm)", 
                         Self.optimalDistanceCm, distance)
        }
        
        return nil
    }
    
    private func validateFaceBounds(_ face: VNFaceObservation, currentStep: LivenessStep) -> String? {
        let boundingBox = face.boundingBox
        
        // Calculate margins
        let topMargin = boundingBox.minY
        let bottomMargin = 1.0 - boundingBox.maxY
        let leftMargin = boundingBox.minX
        let rightMargin = 1.0 - boundingBox.maxX
        
        // Get step-specific margins
        let margins = Self.stepMargins[currentStep] ?? (0.05, 0.05, 0.05, 0.05)
        
        if topMargin < margins.hair {
            return "Move DOWN - top of head is cut off"
        }
        
        if bottomMargin < margins.chin {
            return "Move UP - chin/mouth not visible"
        }
        
        if leftMargin < margins.left {
            return "Move RIGHT - left side of face cut off"
        }
        
        if rightMargin < margins.right {
            return "Move LEFT - right side of face cut off"
        }
        
        return nil
    }
}

// MARK: - Utility Methods
extension CameraViewController {
    
    private func estimateFaceDistance(_ face: VNFaceObservation) -> CGFloat {
        let faceWidth = face.boundingBox.width
        let scaleFactor: CGFloat = 0.4 // Calibrated for typical phone cameras
        let rawDistance = (Self.averageFaceWidthCm / faceWidth) / scaleFactor
        
        // Clamp to reasonable range
        return max(10.0, min(200.0, rawDistance))
    }
    
    private func isEyeOpen(_ eyeLandmarks: VNFaceLandmarkRegion2D?) -> Bool {
        guard let eyeLandmarks = eyeLandmarks else { return true }
        
        // Simple eye open detection based on landmark height
        let points = eyeLandmarks.normalizedPoints
        guard points.count >= 6 else { return true }
        
        // Calculate eye height/width ratio
        let topY = points[1].y // Top of eye
        let bottomY = points[4].y // Bottom of eye
        let leftX = points[0].x // Left corner
        let rightX = points[3].x // Right corner
        
        let eyeHeight = abs(topY - bottomY)
        let eyeWidth = abs(rightX - leftX)
        let ratio = eyeHeight / eyeWidth
        
        // Eye is considered closed if ratio is below threshold
        return ratio > 0.1
    }
    
    private func resetAuthenticationSession(reason: String) {
        DispatchQueue.main.async { [weak self] in
            guard let self = self else { return }
            
            print("🔄 Resetting authentication session: \(reason)")
            
            // Reset all state
            self.currentStep = .humanVerification
            self.completedSteps = 0
            self.sessionActive = false
            self.consecutiveInvalidFrames = 0
            
            // Reset step-specific state
            self.headLeftDone = false
            self.headRightDone = false
            self.zoomOutDone = false
            self.zoomInDone = false
            self.blinkCount = 0
            self.wasEyesOpen = true
            self.lastFaceSize = 0
            self.distanceHistory.removeAll()
            
            // Reset selfie capture state
            self.selfieCancelled = true
            self.selfieInProgress = false
            self.stableFrameCount = 0
            
            // Reset OTP state
            self.isOtpVerified = false
            self.isCompletingVerification = false
            self.stopSpeechRecognition()
            
            // Update UI
            self.instructionLabel.text = reason
            self.updateUI()
        }
    }
    
    private func incrementCompletedSteps() {
        completedSteps += 1
        DispatchQueue.main.async { [weak self] in
            self?.updateUI()
        }
    }
    
    private func updateUI() {
        let stepNumber = currentStep.rawValue
        stepLabel.text = "Step \(stepNumber) of \(Self.totalSteps)"
        progressBar.progress = Float(completedSteps) / Float(Self.totalSteps)
        
        // Update instruction based on current step
        switch currentStep {
        case .humanVerification:
            instructionLabel.text = "Position your face in the circle"
        case .turnHead:
            if !headLeftDone {
                instructionLabel.text = "Turn your head LEFT"
            } else if !headRightDone {
                instructionLabel.text = "Turn your head RIGHT"
            }
        case .blink:
            instructionLabel.text = "Blink your eyes twice (\(blinkCount)/2)"
        case .zoom:
            if !zoomOutDone {
                instructionLabel.text = "Move BACK (zoom out)"
            } else if !zoomInDone {
                instructionLabel.text = "Move FORWARD (zoom in)"
            }
        case .speakOTP:
            instructionLabel.text = "Please say the OTP: \(currentOtp)"
        case .captureSelfie:
            instructionLabel.text = "Hold still for selfie capture..."
        }
    }
    
    private func onFaceLocated(face: VNFaceObservation) {
        // Face is properly positioned - could add visual feedback here
    }
    
    private func onFaceNotLocated() {
        // Face is not properly positioned - could add visual feedback here
    }
    
    private func showError(_ message: String) {
        DispatchQueue.main.async { [weak self] in
            let alert = UIAlertController(title: "Error", message: message, preferredStyle: .alert)
            alert.addAction(UIAlertAction(title: "OK", style: .default) { _ in
                self?.navigationController?.popViewController(animated: true)
            })
            self?.present(alert, animated: true)
        }
    }
}

// MARK: - Speech Recognition
extension CameraViewController {
    
    private func startSpeechRecognition() {
        guard let speechRecognizer = speechRecognizer, speechRecognizer.isAvailable else {
            showError("Speech recognition not available")
            return
        }
        
        currentOtp = generateOTP()
        
        // Request authorization
        SFSpeechRecognizer.requestAuthorization { [weak self] authStatus in
            DispatchQueue.main.async {
                guard let self = self else { return }
                
                switch authStatus {
                case .authorized:
                    self.startListening()
                case .denied, .restricted, .notDetermined:
                    self.showError("Speech recognition permission denied")
                @unknown default:
                    self.showError("Speech recognition error")
                }
            }
        }
    }
    
    private func startListening() {
        guard let audioEngine = audioEngine else { return }
        
        // Cancel previous task
        recognitionTask?.cancel()
        recognitionTask = nil
        
        // Setup audio session
        let audioSession = AVAudioSession.sharedInstance()
        do {
            try audioSession.setCategory(.record, mode: .measurement, options: .duckOthers)
            try audioSession.setActive(true, options: .notifyOthersOnDeactivation)
        } catch {
            showError("Audio session error: \(error.localizedDescription)")
            return
        }
        
        // Create recognition request
        recognitionRequest = SFSpeechAudioBufferRecognitionRequest()
        guard let recognitionRequest = recognitionRequest else {
            showError("Failed to create recognition request")
            return
        }
        
        recognitionRequest.shouldReportPartialResults = true
        
        // Setup audio input
        let inputNode = audioEngine.inputNode
        let recordingFormat = inputNode.outputFormat(forBus: 0)
        
        inputNode.installTap(onBus: 0, bufferSize: 1024, format: recordingFormat) { buffer, _ in
            recognitionRequest.append(buffer)
        }
        
        // Start recognition
        recognitionTask = speechRecognizer?.recognitionTask(with: recognitionRequest) { [weak self] result, error in
            guard let self = self else { return }
            
            if let result = result {
                let transcription = result.bestTranscription.formattedString
                if let detectedOtp = self.extractOTP(from: transcription) {
                    if detectedOtp == self.currentOtp {
                        DispatchQueue.main.async {
                            self.completeOTPVerification(detectedOtp)
                        }
                    }
                }
            }
            
            if error != nil {
                DispatchQueue.main.async {
                    self.stopSpeechRecognition()
                }
            }
        }
        
        // Start audio engine
        audioEngine.prepare()
        do {
            try audioEngine.start()
        } catch {
            showError("Audio engine error: \(error.localizedDescription)")
        }
    }
    
    private func stopSpeechRecognition() {
        audioEngine?.stop()
        audioEngine?.inputNode.removeTap(onBus: 0)
        recognitionRequest?.endAudio()
        recognitionTask?.cancel()
        recognitionRequest = nil
        recognitionTask = nil
    }
    
    private func generateOTP() -> String {
        return String(format: "%04d", Int.random(in: 1000...9999))
    }
    
    private func extractOTP(from text: String) -> String? {
        let pattern = "\\b\\d{4}\\b"
        let regex = try? NSRegularExpression(pattern: pattern)
        let range = NSRange(text.startIndex..., in: text)
        
        if let match = regex?.firstMatch(in: text, range: range) {
            return String(text[Range(match.range, in: text)!])
        }
        
        return nil
    }
    
    private func completeOTPVerification(_ otp: String) {
        guard !isOtpVerified else { return }
        
        isOtpVerified = true
        stopSpeechRecognition()
        
        currentStep = .captureSelfie
        incrementCompletedSteps()
        
        // Reset selfie capture state
        selfieCancelled = false
        stableFrameCount = 0
    }
}

// MARK: - Photo Capture
extension CameraViewController {
    
    private func captureSelfiePicture() {
        guard !selfieInProgress && !selfieCancelled else { return }
        
        selfieInProgress = true
        
        // Use highest quality available
        var settings: AVCapturePhotoSettings
        if photoOutput.availablePhotoCodecTypes.contains(.hevc) {
            settings = AVCapturePhotoSettings(format: [AVVideoCodecKey: AVVideoCodecType.hevc])
        } else if photoOutput.availablePhotoCodecTypes.contains(.jpeg) {
            settings = AVCapturePhotoSettings(format: [AVVideoCodecKey: AVVideoCodecType.jpeg])
        } else {
            settings = AVCapturePhotoSettings()
        }
        
        settings.flashMode = .off
        photoOutput.capturePhoto(with: settings, delegate: self)
    }
    
    private func finishWithSuccess(selfieURL: URL?) {
        DispatchQueue.main.async { [weak self] in
            guard let self = self else { return }
            
            self.isCompletingVerification = true
            
            // Prepare result data
            var resultData: [String: Any] = [
                "success": true,
                "otp": self.currentOtp
            ]
            
            if let selfieURL = selfieURL {
                resultData["selfieUri"] = selfieURL.absoluteString
            }
            
                    // Call completion handler or delegate
        self.delegate?.cameraDidComplete(with: resultData)
        }
    }
    

}

// MARK: - AVCaptureVideoDataOutputSampleBufferDelegate
extension CameraViewController: AVCaptureVideoDataOutputSampleBufferDelegate {
    
    func captureOutput(_ output: AVCaptureOutput, didOutput sampleBuffer: CMSampleBuffer, from connection: AVCaptureConnection) {
        guard let pixelBuffer = CMSampleBufferGetImageBuffer(sampleBuffer) else { return }
        
        let imageRequestHandler = VNImageRequestHandler(cvPixelBuffer: pixelBuffer, orientation: .leftMirrored)
        
        do {
            try imageRequestHandler.perform([faceDetectionRequest, faceLandmarksRequest])
        } catch {
            print("Face detection error: \(error)")
        }
    }
}

// MARK: - AVCapturePhotoCaptureDelegate
extension CameraViewController: AVCapturePhotoCaptureDelegate {
    
    func photoOutput(_ output: AVCapturePhotoOutput, didFinishProcessingPhoto photo: AVCapturePhoto, error: Error?) {
        guard selfieCancelled == false else {
            print("📸 Selfie capture ignored - session was reset")
            selfieInProgress = false
            return
        }
        
        if let error = error {
            print("📸 Selfie capture error: \(error)")
            showError("Failed to capture selfie: \(error.localizedDescription)")
            selfieInProgress = false
            return
        }
        
        guard let imageData = photo.fileDataRepresentation() else {
            print("📸 Failed to get image data")
            showError("Failed to process captured image")
            selfieInProgress = false
            return
        }
        
        // Save to temporary file
        let tempURL = FileManager.default.temporaryDirectory.appendingPathComponent("selfie_\(Date().timeIntervalSince1970).jpg")
        
        do {
            try imageData.write(to: tempURL)
            print("📸 Selfie saved successfully: \(tempURL)")
            finishWithSuccess(selfieURL: tempURL)
        } catch {
            print("📸 Failed to save selfie: \(error)")
            showError("Failed to save captured image")
            selfieInProgress = false
        }
    }
} 