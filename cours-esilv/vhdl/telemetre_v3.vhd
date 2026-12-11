----------------------------------------------------------------------------
-- Telemetre - Etape 3 : generateur d'Enable (Basys 3)
--
-- CLK = 100 MHz / 588 = 170,068 kHz  (1 periode = 5,88 us = 1 mm d'echo)
--   -> compteur de mesure au mm cadence directement par CLK, sans enable
--   -> au cm : enable tous les 10 CLK (17 kHz)
--
-- Enables (tous synchrones sur CLK) :
--   en_cm   : CLK/10      = 17,0 kHz   mesure au cm
--   en_trig : CLK/2       = 85,0 kHz   periode 11,76 us >= 10 us (trigger)
--   en_10hz : CLK/17000   = 10,004 Hz  10 mesures par seconde
--   en_mux  : CLK/425     = 400,16 Hz  multiplexage (100 Hz par digit)
--
-- Validation sur carte :
--   led(0) : bascule a chaque 5 en_10hz   -> 1 Hz
--   led(1) : bascule a chaque 8500 en_cm  -> 1 Hz (les 2 LEDs clignotent
--            ensemble si en_cm et en_10hz sont corrects)
--   afficheurs : 1234 multiplexe avec en_mux
----------------------------------------------------------------------------
library IEEE;
use IEEE.STD_LOGIC_1164.ALL;
use IEEE.NUMERIC_STD.ALL;
library UNISIM;
use UNISIM.VComponents.all;

entity telemetre_v3 is
    Port ( clk_100MHz : in  STD_LOGIC;
           led        : out STD_LOGIC_VECTOR(1 downto 0);
           seg        : out STD_LOGIC_VECTOR(6 downto 0);  -- a..g, actif bas
           dp         : out STD_LOGIC;
           an         : out STD_LOGIC_VECTOR(3 downto 0)); -- actif bas
end telemetre_v3;

architecture Behavioral of telemetre_v3 is
    -- Horloge principale CLK (170 kHz)
    signal cpt_clk   : unsigned(8 downto 0) := (others => '0');
    signal clk_gen_r : std_logic := '0';
    signal CLK       : std_logic;

    -- Enables
    signal cpt_cm    : unsigned(3 downto 0)  := (others => '0');
    signal en_cm     : std_logic := '0';
    signal cpt_trig  : unsigned(0 downto 0)  := (others => '0');
    signal en_trig   : std_logic := '0';
    signal cpt_10hz  : unsigned(14 downto 0) := (others => '0');
    signal en_10hz   : std_logic := '0';
    signal cpt_mux   : unsigned(8 downto 0)  := (others => '0');
    signal en_mux    : std_logic := '0';

    -- Validation LEDs
    signal cpt_led0  : unsigned(2 downto 0)  := (others => '0');
    signal led0_r    : std_logic := '0';
    signal cpt_led1  : unsigned(13 downto 0) := (others => '0');
    signal led1_r    : std_logic := '0';

    -- Affichage
    signal digit_actif : unsigned(1 downto 0) := "00";
    signal milliers, centaines, dizaines, unites : unsigned(3 downto 0);
    signal chiffre   : unsigned(3 downto 0);
    signal seg_pos   : std_logic_vector(6 downto 0);  -- logique positive
begin
    milliers  <= to_unsigned(1, 4);
    centaines <= to_unsigned(2, 4);
    dizaines  <= to_unsigned(3, 4);
    unites    <= to_unsigned(4, 4);

    ------------------------------------------------------------------
    -- Generation de CLK : division par 588 (bascule toutes les 294)
    ------------------------------------------------------------------
    GEN_CLK : process (clk_100MHz)
    begin
        if (clk_100MHz'event and clk_100MHz = '1') then
            if (cpt_clk = 293) then
                cpt_clk   <= (others => '0');
                clk_gen_r <= not clk_gen_r;
            else
                cpt_clk <= cpt_clk + 1;
            end if;
        end if;
    end process;

    -- Buffer d'horloge global pour distribuer CLK proprement
    BUFG_CLK : BUFG port map (I => clk_gen_r, O => CLK);

    ------------------------------------------------------------------
    -- Generateurs d'Enable (impulsion d'une periode de CLK)
    ------------------------------------------------------------------
    GEN_EN_CM : process (CLK)
    begin
        if (CLK'event and CLK = '1') then
            if (cpt_cm = 9) then
                cpt_cm <= (others => '0');
                en_cm  <= '1';
            else
                cpt_cm <= cpt_cm + 1;
                en_cm  <= '0';
            end if;
        end if;
    end process;

    GEN_EN_TRIG : process (CLK)
    begin
        if (CLK'event and CLK = '1') then
            cpt_trig <= cpt_trig + 1;
            en_trig  <= cpt_trig(0);   -- 1 CLK sur 2
        end if;
    end process;

    GEN_EN_10HZ : process (CLK)
    begin
        if (CLK'event and CLK = '1') then
            if (cpt_10hz = 16999) then
                cpt_10hz <= (others => '0');
                en_10hz  <= '1';
            else
                cpt_10hz <= cpt_10hz + 1;
                en_10hz  <= '0';
            end if;
        end if;
    end process;

    GEN_EN_MUX : process (CLK)
    begin
        if (CLK'event and CLK = '1') then
            if (cpt_mux = 424) then
                cpt_mux <= (others => '0');
                en_mux  <= '1';
            else
                cpt_mux <= cpt_mux + 1;
                en_mux  <= '0';
            end if;
        end if;
    end process;

    ------------------------------------------------------------------
    -- Validation : LEDs a 1 Hz
    ------------------------------------------------------------------
    LED0_P : process (CLK)
    begin
        if (CLK'event and CLK = '1') then
            if (en_10hz = '1') then
                if (cpt_led0 = 4) then
                    cpt_led0 <= (others => '0');
                    led0_r   <= not led0_r;
                else
                    cpt_led0 <= cpt_led0 + 1;
                end if;
            end if;
        end if;
    end process;

    LED1_P : process (CLK)
    begin
        if (CLK'event and CLK = '1') then
            if (en_cm = '1') then
                if (cpt_led1 = 8499) then
                    cpt_led1 <= (others => '0');
                    led1_r   <= not led1_r;
                else
                    cpt_led1 <= cpt_led1 + 1;
                end if;
            end if;
        end if;
    end process;

    led(0) <= led0_r;
    led(1) <= led1_r;

    ------------------------------------------------------------------
    -- Affichage 4 digits regi par CLK et en_mux
    ------------------------------------------------------------------
    COMPTEUR_MUX : process (CLK)
    begin
        if (CLK'event and CLK = '1') then
            if (en_mux = '1') then
                digit_actif <= digit_actif + 1;
            end if;
        end if;
    end process;

    ALLUMAGE_DIGITS : process (digit_actif)
    begin
        case digit_actif is
            when "00"   => an <= "1110";
            when "01"   => an <= "1101";
            when "10"   => an <= "1011";
            when others => an <= "0111";
        end case;
    end process;

    MULTIPLEXAGE_DIGITS : process (digit_actif, milliers, centaines, dizaines, unites)
    begin
        case digit_actif is
            when "00"   => chiffre <= unites;
            when "01"   => chiffre <= dizaines;
            when "10"   => chiffre <= centaines;
            when others => chiffre <= milliers;
        end case;
    end process;

    with chiffre select
        seg_pos <= "1111110" when "0000",
                   "0110000" when "0001",
                   "1101101" when "0010",
                   "1111001" when "0011",
                   "0110011" when "0100",
                   "1011011" when "0101",
                   "1011111" when "0110",
                   "1110000" when "0111",
                   "1111111" when "1000",
                   "1111011" when "1001",
                   "0000000" when others;

    seg <= not seg_pos;
    dp  <= '1';
end Behavioral;
