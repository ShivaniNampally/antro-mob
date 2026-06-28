//
//  ContactManager.m
//
#import "React/RCTBridgeModule.h"
#import <Contacts/Contacts.h>
#import <ContactsUI/ContactsUI.h>
#import <Photos/Photos.h>
#import <ImageIO/ImageIO.h>

@interface ContactManager : NSObject <RCTBridgeModule>
@end

@implementation ContactManager

RCT_EXPORT_MODULE();

/**
 * Convert iOS PHAsset URL (ph://) to a Local File Path (file://)
 */
- (NSString *)resolvePhotoPath:(NSString *)uri {
  if ([uri hasPrefix:@"ph://"]) {
    PHAsset *asset = [self fetchAssetFromLocalIdentifier:uri];
    if (!asset) return nil;

    __block NSString *filePath = nil;
    dispatch_semaphore_t sema = dispatch_semaphore_create(0);
    PHImageRequestOptions *options = [[PHImageRequestOptions alloc] init];
    options.synchronous = YES;
    options.networkAccessAllowed = YES;

    [[PHImageManager defaultManager]
        requestImageDataAndOrientationForAsset:asset
                                       options:options
                                 resultHandler:^(NSData * _Nullable imageData,
                                                 NSString * _Nullable dataUTI,
                                                 CGImagePropertyOrientation orientation,
                                                 NSDictionary * _Nullable info) {
                                   if (imageData) {
                                     NSString *tempDir = NSTemporaryDirectory();
                                     NSString *filename = [[NSUUID UUID]
                                         UUIDString];
                                     filePath = [tempDir
                                         stringByAppendingPathComponent:
                                             [filename stringByAppendingPathExtension:@"jpg"]];
                                     [imageData writeToFile:filePath
                                                 atomically:YES];
                                   }
                                   dispatch_semaphore_signal(sema);
                                 }];
    dispatch_semaphore_wait(sema, DISPATCH_TIME_FOREVER);
    return filePath;
  }
  return uri; // Already a file:// path
}

/**
 * Update Contact Image in iOS Contacts
 */
RCT_EXPORT_METHOD(updateContactImage
                  : (NSString *)recordID imageUri
                  : (NSString *)imageUri resolver
                  : (RCTPromiseResolveBlock)resolve rejecter
                  : (RCTPromiseRejectBlock)reject) {
  CNContactStore *store = [[CNContactStore alloc] init];

  NSError *fetchError;
  NSPredicate *predicate =
      [CNContact predicateForContactsWithIdentifiers:@[ recordID ]];
  NSArray *keys = @[ CNContactIdentifierKey, CNContactImageDataKey ];
  NSArray *contacts = [store unifiedContactsMatchingPredicate:predicate
                                                  keysToFetch:keys
                                                        error:&fetchError];

  if (fetchError) {
    reject(@"fetch_error", @"Failed to fetch contact", fetchError);
    return;
  }

  if (contacts.count == 0) {
    NSError *error = [NSError
        errorWithDomain:@"ContactManager"
                   code:404
               userInfo:@{NSLocalizedDescriptionKey : @"No contact found"}];
    reject(@"not_found", @"Contact not found", error);
    return;
  }

  CNMutableContact *contact = [contacts[0] mutableCopy];

  // Convert PHAsset URI if necessary
  NSString *filePath = [self resolvePhotoPath:imageUri];

  NSData *imageData = [NSData dataWithContentsOfFile:filePath];
  if (!imageData) {
    NSError *error = [NSError
        errorWithDomain:@"ContactManager"
                   code:500
               userInfo:@{NSLocalizedDescriptionKey : @"Failed to load image"}];
    reject(@"image_error", @"Failed to load image", error);
    return;
  }

  contact.imageData = imageData;

  CNSaveRequest *saveRequest = [[CNSaveRequest alloc] init];
  [saveRequest updateContact:contact];

  NSError *saveError;
  [store executeSaveRequest:saveRequest error:&saveError];

  if (saveError) {
    reject(@"save_error", @"Failed to update contact", saveError);
  } else {
    resolve(@{@"status" : @"success"});
  }
}

#pragma mark - Helper

- (PHAsset *)fetchAssetFromLocalIdentifier:(NSString *)identifier {
  if (!identifier) return nil;
  NSString *cleanId = [identifier stringByReplacingOccurrencesOfString:@"ph://" withString:@""];
  PHFetchResult<PHAsset *> *result = [PHAsset fetchAssetsWithLocalIdentifiers:@[cleanId] options:nil];
  return result.firstObject;
}
@end
