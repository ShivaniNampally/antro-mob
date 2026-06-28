#import "AppDelegate.h"

#import "CallLogsModule.h"
#import "NotifeeModule.m"
#import <AppCenterReactNative.h>
#import <AppCenterReactNativeAnalytics.h>
#import <AppCenterReactNativeCrashes.h>
#import <Firebase.h>
#import <React/RCTBridgeModule.h>
#import <React/RCTBundleURLProvider.h>
#import <UIKit/UIKit.h>
#import <UserNotifications/UserNotifications.h>
#import <RNCallKeep/RNCallKeep.h>

@implementation AppDelegate

- (BOOL)application:(UIApplication *)application
    didFinishLaunchingWithOptions:(NSDictionary *)launchOptions {
  self.moduleName = @"Antro";
  self.initialProps = @{};

  [FIRApp configure]; // ✅ Initialize Firebase

  [AppCenterReactNative register];
  [AppCenterReactNativeAnalytics registerWithInitiallyEnabled:true];
  [AppCenterReactNativeCrashes registerWithAutomaticProcessing];

  // ✅ Initialize CallKeep
  [RNCallKeep setup:@{
    @"appName": @"Antro",
    @"supportsVideo": @YES,
    @"maximumCallGroups": @3,
    @"maximumCallsPerCallGroup": @1
  }];
  
  // ✅ Observe for screenshot notifications
  [[NSNotificationCenter defaultCenter]
      addObserver:self
         selector:@selector(userDidTakeScreenshot:)
             name:UIApplicationUserDidTakeScreenshotNotification
           object:nil];

  // ✅ Initialize Notification Center
  UNUserNotificationCenter *center =
      [UNUserNotificationCenter currentNotificationCenter];
  center.delegate = self; // ✅ Fix: Set delegate correctly

  [center requestAuthorizationWithOptions:(UNAuthorizationOptionAlert |
                                           UNAuthorizationOptionSound |
                                           UNAuthorizationOptionBadge)
                        completionHandler:^(BOOL granted,
                                            NSError *_Nullable error) {
                          if (granted) {
                            dispatch_async(dispatch_get_main_queue(), ^{
                              [application registerForRemoteNotifications];
                            });
                          }
                        }];

  return [super application:application
      didFinishLaunchingWithOptions:launchOptions];
}

// ✅ Handle Foreground Notifications (When app is active)
- (void)userNotificationCenter:(UNUserNotificationCenter *)center
       willPresentNotification:(UNNotification *)notification
         withCompletionHandler:
             (void (^)(UNNotificationPresentationOptions options))
                 completionHandler {
  completionHandler(UNNotificationPresentationOptionAlert |
                    UNNotificationPresentationOptionSound |
                    UNNotificationPresentationOptionBadge);
}

// ✅ Handle Notification Click Actions
- (void)userNotificationCenter:(UNUserNotificationCenter *)center
    didReceiveNotificationResponse:(UNNotificationResponse *)response
             withCompletionHandler:(void (^)(void))completionHandler {
  NSLog(@"User tapped on notification");

  NSDictionary *userInfo = response.notification.request.content.userInfo;
  NSString *notificationType = userInfo[@"type"];

  if (notificationType) {
    dispatch_async(dispatch_get_main_queue(), ^{
      [[NSNotificationCenter defaultCenter]
          postNotificationName:@"NotificationClicked"
                        object:nil
                      userInfo:userInfo];
    });
  }

  completionHandler();
}

// ✅ Handle App Termination & Restart Notification Handling
- (void)application:(UIApplication *)application
didReceiveRemoteNotification:(NSDictionary *)userInfo
  fetchCompletionHandler:(void (^)(UIBackgroundFetchResult))completionHandler {
  NSLog(@"📩 Background notification received: %@", userInfo);
  completionHandler(UIBackgroundFetchResultNewData);
}

// ✅ Handle Screenshot Detection
- (void)userDidTakeScreenshot:(NSNotification *)notification {
  // Code to blur sensitive content
  NSLog(@"User took a screenshot. Implement sensitive content blurring here.");
}

// ✅ Required for React Native to Find the Bundle
- (NSURL *)sourceURLForBridge:(RCTBridge *)bridge {
  return [self bundleURL];
}

- (NSURL *)bundleURL {
#if DEBUG
  return [[RCTBundleURLProvider sharedSettings]
      jsBundleURLForBundleRoot:@".expo/.virtual-metro-entry"];
#else
  return [[NSBundle mainBundle] URLForResource:@"main"
                                 withExtension:@"jsbundle"];
#endif
}

@end
