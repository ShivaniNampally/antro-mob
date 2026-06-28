//
//  FavoriteContacts.h
//  Antro
//
//  Created by Antro on 11/03/25.
//

#import <Contacts/Contacts.h>
#import <React/RCTBridgeModule.h>

@interface RCT_EXTERN_MODULE (FavoriteContacts, NSObject)

RCT_EXTERN_METHOD(markAsFavorite
                  : (NSString *)contactId isFavorite
                  : (BOOL)isFavorite resolver
                  : (RCTPromiseResolveBlock)resolve rejecter
                  : (RCTPromiseRejectBlock)reject)

RCT_EXTERN_METHOD(isContactFavorite
                  : (NSString *)contactId resolver
                  : (RCTPromiseResolveBlock)resolve rejecter
                  : (RCTPromiseRejectBlock)reject)

@end
