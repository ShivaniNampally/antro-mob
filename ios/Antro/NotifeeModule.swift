//
//  MyNotifee.swift
//  Antro
//
//  Created by Antro on 06/03/25.
//

import Foundation
import React
import UserNotifications

@objc(NotificationModule)
class NotificationModule: NSObject {

  private let center = UNUserNotificationCenter.current()

  /**
   * ✅ Create a notification channel (iOS does not require explicit channels)
   */
  @objc(createChannel:importance:resolver:rejecter:)
  func createChannel(
    name: String, importance: NSInteger,
    resolver: @escaping RCTPromiseResolveBlock,
    rejecter: @escaping RCTPromiseRejectBlock
  ) {
    resolver("iOS does not require explicit notification channels")
  }

  /**
   * ✅ Display a local notification
   */
  @objc(displayNotification:body:notificationId:resolver:rejecter:)
  func displayNotification(
    title: String, body: String, notificationId: NSInteger,
    resolver: @escaping RCTPromiseResolveBlock,
    rejecter: @escaping RCTPromiseRejectBlock
  ) {
    let content = UNMutableNotificationContent()
    content.title = title
    content.body = body
    content.sound = UNNotificationSound.default

    let trigger = UNTimeIntervalNotificationTrigger(
      timeInterval: 1, repeats: false)
    let request = UNNotificationRequest(
      identifier: "\(notificationId)", content: content, trigger: trigger)

    center.add(request) { error in
      if let error = error {
        rejecter("ERROR", error.localizedDescription, error)
      } else {
        resolver("Notification Displayed")
      }
    }
  }

  /**
   * ✅ Request notification permissions
   */
  @objc(requestNotificationPermissions:rejecter:)
  func requestNotificationPermissions(
    resolver: @escaping RCTPromiseResolveBlock,
    rejecter: @escaping RCTPromiseRejectBlock
  ) {
    center.requestAuthorization(options: [.alert, .sound, .badge]) {
      granted, error in
      if let error = error {
        rejecter("ERROR", error.localizedDescription, error)
      } else {
        resolver(granted ? "Permission Granted" : "Permission Denied")
      }
    }
  }

  // Required for React Native to recognize the module
  @objc
  static func requiresMainQueueSetup() -> Bool {
    return true
  }
}
