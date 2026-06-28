//
//  FaceLoginModule.swift
//  Antro
//
//  Created by AI Assistant on iOS Camera Implementation
//

import Foundation
import React
import UIKit

@objc(FaceLoginModule)
class FaceLoginModule: NSObject, RCTBridgeModule, CameraViewControllerDelegate {
    
    private var currentResolve: RCTPromiseResolveBlock?
    private var currentReject: RCTPromiseRejectBlock?
    
    static func moduleName() -> String! {
        return "FaceLoginModule"
    }
    
    static func requiresMainQueueSetup() -> Bool {
        return true
    }
    
    @objc func startFaceLogin(_ resolve: @escaping RCTPromiseResolveBlock, rejecter reject: @escaping RCTPromiseRejectBlock) {
        
        // Store the promise handlers
        currentResolve = resolve
        currentReject = reject
        
        DispatchQueue.main.async {
            guard let rootViewController = UIApplication.shared.delegate?.window??.rootViewController else {
                reject("NO_ROOT_VC", "Root view controller not found", nil)
                return
            }
            
            // Create storyboard and camera view controller
            let storyboard = UIStoryboard(name: "CameraStoryboard", bundle: nil)
            guard let cameraVC = storyboard.instantiateViewController(withIdentifier: "CameraViewController") as? CameraViewController else {
                reject("STORYBOARD_ERROR", "Failed to instantiate camera view controller", nil)
                return
            }
            
            // Set delegate
            cameraVC.delegate = self
            
            // Present modally
            let navigationController = UINavigationController(rootViewController: cameraVC)
            navigationController.modalPresentationStyle = .fullScreen
            rootViewController.present(navigationController, animated: true)
        }
    }
    
    // MARK: - CameraViewControllerDelegate
    func cameraDidComplete(with result: [String: Any]) {
        currentResolve?(result)
        currentResolve = nil
        currentReject = nil
    }
} 