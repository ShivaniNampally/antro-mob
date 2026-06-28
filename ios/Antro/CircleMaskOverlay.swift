//
//  CircleMaskOverlay.swift
//  Antro
//
//  Created by AI Assistant on iOS Camera Implementation
//

import UIKit

class CircleMaskOverlay: UIView {
    
    private let overlayBackgroundColor = UIColor(red: 0.835, green: 0.882, blue: 1.0, alpha: 1.0) // #D5E1FF
    
    override init(frame: CGRect) {
        super.init(frame: frame)
        setupView()
    }
    
    required init?(coder: NSCoder) {
        super.init(coder: coder)
        setupView()
    }
    
    private func setupView() {
        self.backgroundColor = UIColor.clear
        isUserInteractionEnabled = false
        isOpaque = false
    }
    
    override func draw(_ rect: CGRect) {
        super.draw(rect)
        
        guard let context = UIGraphicsGetCurrentContext() else { return }
        
        // Fill entire view with background color
        context.setFillColor(overlayBackgroundColor.cgColor)
        context.fill(rect)
        
        // Create circular mask in center
        let radius = min(rect.width, rect.height) / 2.0
        let center = CGPoint(x: rect.width / 2.0, y: rect.height / 2.0)
        
        // Punch out the circle using blend mode
        context.setBlendMode(.clear)
        context.setFillColor(UIColor.black.cgColor) // Color doesn't matter with clear blend mode
        context.fillEllipse(in: CGRect(x: center.x - radius, y: center.y - radius, 
                                      width: radius * 2, height: radius * 2))
    }
} 