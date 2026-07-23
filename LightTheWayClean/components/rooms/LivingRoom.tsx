import React from "react";
import {
  Animated,
  StyleProp,
  Text,
  TextInput,
  TextStyle,
  TouchableOpacity,
  View,
  ViewStyle,
} from "react-native";

type LivingRoomStyles = {
  livingRoomResponseCard: StyleProp<ViewStyle>;
  livingRoomResponseTitle: StyleProp<TextStyle>;
  livingRoomResponseText: StyleProp<TextStyle>;
  adviceTextInput: StyleProp<TextStyle>;
  livingRoomPrimaryButton: StyleProp<ViewStyle>;
  unpackDisabledButton: StyleProp<ViewStyle>;
  livingRoomPrimaryButtonText: StyleProp<TextStyle>;
  livingRoomTextButton: StyleProp<ViewStyle>;
  livingRoomTextButtonText: StyleProp<TextStyle>;
};

type LivingRoomProps = {
  livingRoomStage: string;
  styles: LivingRoomStyles;
  mainRoomResponseOpacity: Animated.Value;
  adviceMessage: string;
  adviceReflection: string;
  setAdviceMessage: (value: string) => void;
  respondToAdvice: () => void;
  onKeepTalking: () => void;
  showLivingRoomMenu: () => void;
};

export default function LivingRoom({
  livingRoomStage,
  styles,
  mainRoomResponseOpacity,
  adviceMessage,
  adviceReflection,
  setAdviceMessage,
  respondToAdvice,
  onKeepTalking,
  showLivingRoomMenu,
}: LivingRoomProps) {
  return (
    <View>
      {livingRoomStage === "advice" && (
        <Animated.View
          style={[
            styles.livingRoomResponseCard,
            { opacity: mainRoomResponseOpacity },
          ]}
        >
          <Text style={styles.livingRoomResponseTitle}>
            What’s on your mind?
          </Text>

          <Text style={styles.livingRoomResponseText}>
            You don’t have to explain it perfectly. Start wherever it feels
            easiest.
          </Text>

          <TextInput
            value={adviceMessage}
            onChangeText={setAdviceMessage}
            placeholder="tell me what’s been weighing on you..."
            placeholderTextColor="rgba(86, 76, 65, 0.48)"
            multiline
            maxLength={1800}
            textAlignVertical="top"
            style={styles.adviceTextInput}
          />

          <TouchableOpacity
            activeOpacity={0.82}
            onPress={respondToAdvice}
            disabled={!adviceMessage.trim()}
            style={[
              styles.livingRoomPrimaryButton,
              !adviceMessage.trim() && styles.unpackDisabledButton,
            ]}
          >
            <Text style={styles.livingRoomPrimaryButtonText}>
              Help me think this through
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={showLivingRoomMenu}
            style={styles.livingRoomTextButton}
          >
            <Text style={styles.livingRoomTextButtonText}>
              choose something else
            </Text>
          </TouchableOpacity>
        </Animated.View>
      )}

      {livingRoomStage === "adviceResponse" && (
        <Animated.View
          style={[
            styles.livingRoomResponseCard,
            { opacity: mainRoomResponseOpacity },
          ]}
        >
          <Text style={styles.livingRoomResponseTitle}>
            Thank you for trusting me with this.
          </Text>

          <Text style={styles.livingRoomResponseText}>{adviceReflection}</Text>

          <TouchableOpacity
            activeOpacity={0.82}
            onPress={onKeepTalking}
            style={styles.livingRoomPrimaryButton}
          >
            <Text style={styles.livingRoomPrimaryButtonText}>Keep talking</Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={showLivingRoomMenu}
            style={styles.livingRoomTextButton}
          >
            <Text style={styles.livingRoomTextButtonText}>
              choose another way to begin
            </Text>
          </TouchableOpacity>
        </Animated.View>
      )}

      {livingRoomStage === "celebration" && (
                    <Animated.View
                      style={[
                        styles.livingRoomResponseCard,
                        { opacity: mainRoomResponseOpacity },
                      ]}
                    >
                      <Text style={styles.livingRoomResponseTitle}>
                        Tell me the good news.
                      </Text>
                      <Text style={styles.livingRoomResponseText}>
                        This deserves a little room of its own.
                      </Text>
      
                      <TextInput
                        value={adviceMessage}
                        onChangeText={setAdviceMessage}
                        placeholder="what would you like to celebrate?"
                        placeholderTextColor="rgba(86, 76, 65, 0.48)"
                        multiline
                        maxLength={1200}
                        textAlignVertical="top"
                        style={styles.adviceTextInput}
                      />
      
                      <TouchableOpacity
                        activeOpacity={0.8}
                        onPress={showLivingRoomMenu}
                        style={styles.livingRoomTextButton}
                      >
                        <Text style={styles.livingRoomTextButtonText}>
                          choose something else
                        </Text>
                      </TouchableOpacity>
                    </Animated.View>
                  )}
    </View>
  );
}