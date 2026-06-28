//
//  MyNotifee.m
//  Antro
//
//  Created by Antro on 06/03/25.
//

#import "React/RCTBridgeModule.h"
#import <UserNotifications/UserNotifications.h>

@interface RCT_EXTERN_MODULE (NotificationModule, NSObject)

// Create notification channel (iOS does not require explicit channels)
RCT_EXTERN_METHOD(createChannel
                  : (NSString *)name importance
                  : (NSInteger)importance resolver
                  : (RCTPromiseResolveBlock)resolve rejecter
                  : (RCTPromiseRejectBlock)reject)

// Display a local notification
RCT_EXTERN_METHOD(displayNotification
                  : (NSString *)title body
                  : (NSString *)body notificationId
                  : (NSInteger)notificationId resolver
                  : (RCTPromiseResolveBlock)resolve rejecter
                  : (RCTPromiseRejectBlock)reject)

// Request notification permissions (iOS specific)
RCT_EXTERN_METHOD(requestNotificationPermissions
                  : (RCTPromiseResolveBlock)resolve rejecter
                  : (RCTPromiseRejectBlock)reject)

@end
