import { File, Paths } from "expo-file-system"
import * as ImageManipulator from "expo-image-manipulator"
import { Image } from "react-native"

const MAX_CV_DIMENSION = 2048
const CV_JPEG_QUALITY = 0.88

function getImageSize(uri: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    Image.getSize(
      uri,
      (width, height) => resolve({ width, height }),
      (error) => reject(error),
    )
  })
}

/**
 * Optimizes captured photo safely for backend Computer Vision object/SKU detection:
 * - Only resizes if longest side exceeds 2048px (preserves aspect ratio).
 * - Uses 0.88 JPEG quality so SKU labels remain crisp without multi-MB upload bloat.
 */
export async function preparePhotoForCV(rawUri: string): Promise<string> {
  try {
    const { width, height } = await getImageSize(rawUri)
    const longest = Math.max(width, height)
    const actions: ImageManipulator.Action[] = []

    if (longest > MAX_CV_DIMENSION) {
      if (width >= height) {
        actions.push({ resize: { width: MAX_CV_DIMENSION } })
      } else {
        actions.push({ resize: { height: MAX_CV_DIMENSION } })
      }
    }

    const result = await ImageManipulator.manipulateAsync(rawUri, actions, {
      compress: CV_JPEG_QUALITY,
      format: ImageManipulator.SaveFormat.JPEG,
    })
    return result.uri
  } catch {
    return rawUri
  }
}

/**
 * Persists a temporary local copy in cacheDirectory so failed uploads can be retried
 * without walking back to the shelf.
 */
export async function persistRetryPhoto(uri: string): Promise<string> {
  try {
    const source = new File(uri)
    const target = new File(Paths.cache, `staff-retry-${Date.now()}.jpg`)
    source.copy(target)
    return target.uri
  } catch {
    return uri
  }
}

export async function deleteRetryPhoto(uri: string | null | undefined): Promise<void> {
  if (!uri) return
  try {
    const file = new File(uri)
    if (file.exists) {
      file.delete()
    }
  } catch {
    // Ignore cleanup errors for already-removed cache files
  }
}
