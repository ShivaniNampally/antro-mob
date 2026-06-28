#import <Expo/Expo.h>
#import <Foundation/Foundation.h>
#import <RCTAppDelegate.h>
#import <React/RCTBridgeDelegate.h>
#import <UIKit/UIKit.h>
#import <UserNotifications/UserNotifications.h> // ✅ Import UserNotifications

@interface AppDelegate: EXAppDelegateWrapper <UNUserNotificationCenterDelegate> // ✅ Add UNUserNotificationCenterDelegate

@end
