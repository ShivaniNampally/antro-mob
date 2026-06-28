//
//  CallLogsModule.m
//  Antro
//
//  Created by Antro on 06/03/25.
//

#import "CallLogsModule.h"
#import <CallKit/CallKit.h>
#import <React/RCTLog.h>

@implementation CallLogsModule

RCT_EXPORT_MODULE();

RCT_EXPORT_METHOD(getRecentCalls
                  : (RCTPromiseResolveBlock)resolve rejecter
                  : (RCTPromiseRejectBlock)reject) {
  RCTLogInfo(@"[CallLogsModule] Fetching recent calls...");

  CXCallObserver *callObserver = [[CXCallObserver alloc] init];
  NSMutableArray *callHistory = [NSMutableArray new];

  for (CXCall *call in callObserver.calls) {
    NSDictionary *callData = @{
      @"UUID" : call.UUID.UUIDString,
      @"isOutgoing" : @(call.outgoing),
      @"isOnHold" : @(call.onHold),
      @"isEnded" : @(call.hasEnded),
      @"isIncoming" : @(!call.outgoing)
    };

    RCTLogInfo(@"[CallLogsModule] Call Data: %@", callData);
    [callHistory addObject:callData];
  }

  if (callHistory.count > 0) {
    RCTLogInfo(@"[CallLogsModule] Successfully retrieved call history.");
    resolve(callHistory);
  } else {
    NSString *errorMsg = @"No Call Logs Found";
    NSError *error =
        [NSError errorWithDomain:@"CallLogsModule"
                            code:404
                        userInfo:@{NSLocalizedDescriptionKey : errorMsg}];
  }
}

@end
