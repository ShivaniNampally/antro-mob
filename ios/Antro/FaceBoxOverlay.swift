//
//  FaceBoxOverlay.swift
//  Antro
//
//  Created by AI Assistant on iOS Camera Implementation
//

import UIKit

class FaceBoxOverlay: UIView {
    
    private var faceRect: CGRect?
    private let strokeWidth: CGFloat = 6.0
    private let strokeColor: UIColor = .green
    
    override init(frame: CGRect) {
        super.init(frame: frame)
        setupView()
    }
    
    required init?(coder: NSCoder) {
        super.init(coder: coder)
        setupView()
    }
    
    private func setupView() {
        backgroundColor = UIColor.clear
        isUserInteractionEnabled = false
    }
    
    func setFaceRect(_ rect: CGRect?) {
        faceRect = rect
        setNeedsDisplay()
    }
    
    override func draw(_ rect: CGRect) {
        super.draw(rect)
        
        guard let context = UIGraphicsGetCurrentContext(),
              let faceRect = faceRect else { return }
        
        // Draw face bounding box
        context.setStrokeColor(strokeColor.cgColor)
        context.setLineWidth(strokeWidth)
        context.stroke(faceRect)
    }
} 