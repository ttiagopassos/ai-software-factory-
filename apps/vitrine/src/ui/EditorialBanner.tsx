import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { imageSource } from '../catalog/images';
import { resolveDestination } from '../catalog/resolve-destination';
import type { CatalogAdapter } from '../catalog/types';
import { visibleFraction } from '../domain/visibility';
import type { HomeModule } from '../layout/types';
import { RemoteImage } from './RemoteImage';
import { colors, focusRing, space } from './theme';
import { useImpression } from './use-impression';

type Props = {
  module: HomeModule;
  adapter: CatalogAdapter;
  visitId: string;
  forceBroken?: boolean;
  viewportHeight: number;
  scrollY: number;
  topInset: number;
  bottomInset: number;
  onImpression: () => void;
  onOpen: () => void;
  onInvalid: (raw: string) => void;
};

export function EditorialBanner(props: Props) {
  const destination = resolveDestination(props.module.destination, props.adapter);
  const [broken, setBroken] = useState(props.forceBroken === true || imageSource(props.module.image) == null);
  const [box, setBox] = useState({ y: 0, height: 0 });
  const usableImage = !broken && Boolean(props.module.image);
  const hide = !usableImage && destination.kind !== 'listing';

  useEffect(() => {
    if (destination.kind === 'invalid') props.onInvalid(destination.raw);
  }, [destination, props]);

  const fraction = visibleFraction({
    itemStart: box.y - props.scrollY,
    itemSize: box.height,
    viewStart: props.topInset,
    viewEnd: props.viewportHeight - props.bottomInset,
  });
  useImpression(`${props.visitId}:${props.module.moduleId}`, !hide && fraction >= 0.5, props.onImpression);

  if (hide) return null;
  const open = destination.kind === 'listing' ? props.onOpen : undefined;
  return (
    <View
      style={styles.wrap}
      onLayout={(event) => setBox({ y: event.nativeEvent.layout.y, height: event.nativeEvent.layout.height })}
    >
      {props.module.title ? <Text style={styles.title}>{props.module.title}</Text> : null}
      <Pressable
        accessibilityRole={open ? 'button' : 'image'}
        accessibilityLabel={props.module.alt ?? props.module.title ?? 'Banner'}
        disabled={!open}
        onPress={open}
        style={({ focused }) => focusRing(focused)}
      >
        <RemoteImage
          imageKey={props.module.image}
          aspectRatio={16 / 9}
          forceBroken={props.forceBroken}
          onBroken={() => setBroken(true)}
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: space.page, gap: 8 },
  title: { color: colors.ink, fontSize: 18, fontWeight: '700' },
});
