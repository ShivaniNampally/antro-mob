//
//  FavoriteContacts.m
//  Antro
//
//  Created by Antro on 11/03/25.
//

#import "FavoriteContacts.h"
#import <React/RCTLog.h>

@implementation FavoriteContacts

RCT_EXPORT_MODULE()

/**
 * ✅ **Mark a contact as favorite (Stores manually in NSUserDefaults)**
 */
RCT_EXPORT_METHOD(markAsFavorite
                  : (NSString *)contactId isFavorite
                  : (BOOL)isFavorite resolver
                  : (RCTPromiseResolveBlock)resolve rejecter
                  : (RCTPromiseRejectBlock)reject) {
  if (!contactId) {
    RCTLogError(@"❌ Invalid contact ID received.");
    reject(@"INVALID_ID", @"Invalid contact ID", nil);
    return;
  }

  // Retrieve stored favorites
  NSUserDefaults *defaults = [NSUserDefaults standardUserDefaults];
  NSMutableArray *favoriteContacts =
      [[defaults arrayForKey:@"FavoriteContacts"] mutableCopy];

  if (!favoriteContacts) {
    favoriteContacts = [[NSMutableArray alloc] init];
  }

  if (isFavorite) {
    if (![favoriteContacts containsObject:contactId]) {
      [favoriteContacts addObject:contactId]; // Add to favorites
      RCTLogInfo(@"✅ Contact %@ marked as favorite.", contactId);
    } else {
      RCTLogInfo(@"ℹ️ Contact %@ is already a favorite.", contactId);
    }
  } else {
    if ([favoriteContacts containsObject:contactId]) {
      [favoriteContacts removeObject:contactId]; // Remove from favorites
      RCTLogInfo(@"✅ Contact %@ removed from favorites.", contactId);
    } else {
      RCTLogInfo(@"ℹ️ Contact %@ was not in favorites.", contactId);
    }
  }

  [defaults setObject:favoriteContacts forKey:@"FavoriteContacts"];
  [defaults synchronize];

  resolve(@"Success: Contact updated as favorite");
}

/**
 * ✅ **Check if a contact is marked as favorite**
 */
RCT_EXPORT_METHOD(isContactFavorite
                  : (NSString *)contactId resolver
                  : (RCTPromiseResolveBlock)resolve rejecter
                  : (RCTPromiseRejectBlock)reject) {
  if (!contactId) {
    RCTLogError(@"❌ Invalid contact ID received.");
    reject(@"INVALID_ID", @"Invalid contact ID", nil);
    return;
  }

  NSUserDefaults *defaults = [NSUserDefaults standardUserDefaults];
  NSArray *favoriteContacts = [defaults arrayForKey:@"FavoriteContacts"];

  BOOL isFavorite = [favoriteContacts containsObject:contactId];

  if (isFavorite) {
    RCTLogInfo(@"✅ Contact %@ is marked as favorite.", contactId);
  } else {
    RCTLogInfo(@"❌ Contact %@ is NOT marked as favorite.", contactId);
  }

  resolve(@(isFavorite));
}

@end
