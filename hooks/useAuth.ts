
import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '../lib/supabaseClient';
import type { Profile } from '../types';
import type { Session } from '@supabase/supabase-js';

export const useAuth = () => {
    const [session, setSession] = useState<Session | null>(null);
    const [profile, setProfile] = useState<Profile | null>(null);
    const [loadingInitial, setLoadingInitial] = useState(true);
    const [profileError, setProfileError] = useState<string | null>(null);
    const channelRef = useRef<any>(null);

    const fetchProfile = useCallback(async (user: any) => {
        try {
            setProfileError(null);
            const { data, error } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', user.id)
                .single();

            if (error) {
                // If profile doesn't exist for a valid user, it's a critical data issue.
                if (error.code === 'PGRST116') { // "No rows found"
                    throw new Error("Your user profile could not be found. Please contact support.");
                }
                throw error;
            }
            
            const userProfile = data as Profile;
            setProfile(userProfile);
            return userProfile;
        } catch (error: any) {
            console.error("Error fetching profile:", error);
            setProfileError(error.message || "Could not load your profile. Please check your network connection.");
            setProfile(null);
            return null;
        }
    }, []);

    const setupPresenceChannel = useCallback((user: any, userProfile: Profile) => {
        if (channelRef.current) {
            supabase.removeChannel(channelRef.current);
            channelRef.current = null;
        }
        
        const channel = supabase.channel(`online-users`, {
            config: { presence: { key: user.id } },
        });

        channel.subscribe(async (status) => {
            if (status === 'SUBSCRIBED') {
                await channel.track({ 
                    user_id: user.id, 
                    full_name: userProfile.full_name,
                    role: userProfile.role,
                    online_at: new Date().toISOString() 
                });
            }
        });
        channelRef.current = channel;
    }, []);

    useEffect(() => {
        // Use onAuthStateChange as the single source of truth.
        // It fires an INITIAL_SESSION event on page load.
        const { data: { subscription } } = supabase.auth.onAuthStateChange(
            async (event, currentSession) => {
                try {
                    setSession(currentSession);

                    if (currentSession?.user) {
                        const userProfile = await fetchProfile(currentSession.user);
                        if (userProfile) {
                            setupPresenceChannel(currentSession.user, userProfile);
                        }
                    } else {
                        // User is signed out
                        setProfile(null);
                        if (channelRef.current) {
                            supabase.removeChannel(channelRef.current);
                            channelRef.current = null;
                        }
                    }
                } catch (e) {
                    // Errors from fetchProfile are already handled inside it by setting profileError
                    console.error("Error in onAuthStateChange handler:", e);
                } finally {
                    // This block will run after the first INITIAL_SESSION event,
                    // and also after SIGNED_IN/SIGNED_OUT events. We only want to
                    // stop the initial loading screen once.
                    if (loadingInitial) {
                        setLoadingInitial(false);
                    }
                }
            }
        );

        return () => {
            subscription.unsubscribe();
            if (channelRef.current) {
                supabase.removeChannel(channelRef.current);
            }
        };
    // fetchProfile and setupPresenceChannel are wrapped in useCallback, so they are stable.
    }, [fetchProfile, setupPresenceChannel, loadingInitial]);

    return { session, profile, loading: loadingInitial, profileError, setProfileError };
};
