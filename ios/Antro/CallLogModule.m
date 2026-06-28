//
//  CallLogModule.m
//  Antro
//
#import "CallLogModule.h"
#import <React/RCTLog.h>
#import <CallKit/CallKit.h>

@implementation CallLogModule

RCT_EXPORT_MODULE();

RCT_EXPORT_METHOD(getRecentCalls:(RCTPromiseResolveBlock)resolve
                   rejecter:(RCTPromiseRejectBlock)reject) {
    RCTLogInfo(@"[CallLogModule] Fetching recent calls...");
    
    CXCallObserver *callObserver = [[CXCallObserver alloc] init];
    NSMutableArray *callHistory = [NSMutableArray new];

    for (CXCall *call in callObserver.calls) {
        NSDictionary *callData = @{
            @"UUID": call.UUID.UUIDString,
            @"isOutgoing": @(call.outgoing),
            @"isOnHold": @(call.onHold),
            @"isEnded": @(call.hasEnded),
            @"isIncoming": @(!call.outgoing)
        };

        RCTLogInfo(@"[CallLogModule] Call Data: %@", callData);
        [callHistory addObject:callData];
    }

    if (callHistory.count > 0) {
        RCTLogInfo(@"[CallLogModule] Successfully retrieved call history.");
        resolve(callHistory);
    } else {
        NSString *errorMsg = @"No Call Logs Found";
        NSError *error = [NSError errorWithDomain:@"CallLogModule"
                                             code:404
                                         userInfo:@{NSLocalizedDescriptionKey: errorMsg}];
    }
}

@end
